import { Router, type IRouter } from "express";
import { eq, and, sql } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import { db, notificationsTable, usersTable } from "@workspace/db";
import {
  ListNotificationsQueryParams,
  CreateNotificationBody,
  MarkNotificationReadParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

// GET /notifications
router.get("/notifications", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  const clerkId = auth?.userId;

  const parsed = ListNotificationsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // Get user id from clerkId if authenticated
  let dbUserId: number | null = null;
  if (clerkId) {
    const [user] = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.clerkId, clerkId));
    dbUserId = user?.id ?? null;
  }

  const conditions: any[] = [];
  // Show global notifications (userId null) or user-specific ones
  if (dbUserId) {
    conditions.push(
      sql`(${notificationsTable.userId} is null or ${notificationsTable.userId} = ${dbUserId})`
    );
  }
  if (parsed.data.unreadOnly) conditions.push(eq(notificationsTable.isRead, false));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [notifications, unreadResult] = await Promise.all([
    db.select().from(notificationsTable).where(where).orderBy(notificationsTable.createdAt),
    db
      .select({ count: sql<number>`count(*)` })
      .from(notificationsTable)
      .where(
        dbUserId
          ? and(
              sql`(${notificationsTable.userId} is null or ${notificationsTable.userId} = ${dbUserId})`,
              eq(notificationsTable.isRead, false)
            )
          : eq(notificationsTable.isRead, false)
      ),
  ]);

  res.json({ notifications, unreadCount: Number(unreadResult[0]?.count ?? 0) });
});

// POST /notifications
router.post("/notifications", async (req, res): Promise<void> => {
  const parsed = CreateNotificationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [notification] = await db.insert(notificationsTable).values(parsed.data).returning();
  res.status(201).json(notification);
});

// PATCH /notifications/:id/read
router.patch("/notifications/:id/read", async (req, res): Promise<void> => {
  const params = MarkNotificationReadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [notification] = await db
    .update(notificationsTable)
    .set({ isRead: true })
    .where(eq(notificationsTable.id, params.data.id))
    .returning();

  if (!notification) {
    res.status(404).json({ error: "Notification not found" });
    return;
  }

  res.json(notification);
});

// PATCH /notifications/read-all
router.patch("/notifications/read-all", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  const clerkId = auth?.userId;

  let dbUserId: number | null = null;
  if (clerkId) {
    const [user] = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.clerkId, clerkId));
    dbUserId = user?.id ?? null;
  }

  if (dbUserId) {
    await db
      .update(notificationsTable)
      .set({ isRead: true })
      .where(
        sql`(${notificationsTable.userId} is null or ${notificationsTable.userId} = ${dbUserId})`
      );
  } else {
    await db.update(notificationsTable).set({ isRead: true });
  }

  res.json({ success: true });
});

export default router;
