import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import { db, leaveRequestsTable, usersTable } from "@workspace/db";
import {
  ListLeaveRequestsQueryParams,
  CreateLeaveRequestBody,
  ApproveLeaveRequestParams,
  RejectLeaveRequestParams,
  RejectLeaveRequestBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

// GET /leave
router.get("/leave", async (req, res): Promise<void> => {
  const parsed = ListLeaveRequestsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { userId, status } = parsed.data;
  const conditions: any[] = [];

  if (userId) conditions.push(eq(leaveRequestsTable.userId, userId));
  if (status) conditions.push(eq(leaveRequestsTable.status, status));

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const requests = await db.select().from(leaveRequestsTable).where(where).orderBy(leaveRequestsTable.createdAt);

  res.json(requests);
});

// POST /leave
router.post("/leave", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  const clerkId = auth?.userId;

  const parsed = CreateLeaveRequestBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  let userId = 1;
  if (clerkId) {
    const [user] = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.clerkId, clerkId));
    if (user) userId = user.id;
  }

  const [request] = await db.insert(leaveRequestsTable).values({ ...parsed.data, userId }).returning();
  res.status(201).json(request);
});

// PATCH /leave/:id/approve
router.patch("/leave/:id/approve", async (req, res): Promise<void> => {
  const params = ApproveLeaveRequestParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [request] = await db
    .update(leaveRequestsTable)
    .set({ status: "approved" })
    .where(eq(leaveRequestsTable.id, params.data.id))
    .returning();

  if (!request) {
    res.status(404).json({ error: "Leave request not found" });
    return;
  }

  res.json(request);
});

// PATCH /leave/:id/reject
router.patch("/leave/:id/reject", async (req, res): Promise<void> => {
  const params = RejectLeaveRequestParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = RejectLeaveRequestBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [request] = await db
    .update(leaveRequestsTable)
    .set({ status: "rejected", rejectionReason: parsed.data.rejectionReason })
    .where(eq(leaveRequestsTable.id, params.data.id))
    .returning();

  if (!request) {
    res.status(404).json({ error: "Leave request not found" });
    return;
  }

  res.json(request);
});

export default router;
