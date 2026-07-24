import { Router, type IRouter } from "express";
import { eq, and, sql } from "drizzle-orm";
import { db, feesTable } from "@workspace/db";
import {
  ListFeesQueryParams,
  CreateFeeBody,
  PayFeeParams,
  PayFeeBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

// GET /fees
router.get("/fees", async (req, res): Promise<void> => {
  const parsed = ListFeesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { studentId, status } = parsed.data;
  const conditions: any[] = [];

  if (studentId) conditions.push(eq(feesTable.studentId, studentId));
  if (status) conditions.push(eq(feesTable.status, status));

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const [fees, countResult] = await Promise.all([
    db.select().from(feesTable).where(where).orderBy(feesTable.dueDate),
    db.select({ count: sql<number>`count(*)` }).from(feesTable).where(where),
  ]);

  res.json({ fees, total: Number(countResult[0]?.count ?? 0) });
});

// POST /fees
router.post("/fees", async (req, res): Promise<void> => {
  const parsed = CreateFeeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [fee] = await db.insert(feesTable).values(parsed.data).returning();
  res.status(201).json(fee);
});

// POST /fees/:id/pay
router.post("/fees/:id/pay", async (req, res): Promise<void> => {
  const params = PayFeeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = PayFeeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db.select().from(feesTable).where(eq(feesTable.id, params.data.id));
  if (!existing) {
    res.status(404).json({ error: "Fee not found" });
    return;
  }

  const totalAmount = Number(existing.amount);
  const paidAmount = parsed.data.paidAmount;
  const status = paidAmount >= totalAmount ? "paid" : "partial";
  const today = new Date().toISOString().split("T")[0];

  const [fee] = await db
    .update(feesTable)
    .set({ paidAmount: String(paidAmount), paidDate: today, status })
    .where(eq(feesTable.id, params.data.id))
    .returning();

  res.json(fee);
});

// GET /fees/summary
router.get("/fees/summary", async (_req, res): Promise<void> => {
  const result = await db
    .select({
      totalBilled: sql<number>`coalesce(sum(${feesTable.amount}::numeric), 0)`,
      totalCollected: sql<number>`coalesce(sum(${feesTable.paidAmount}::numeric) filter (where ${feesTable.status} in ('paid', 'partial')), 0)`,
      totalPending: sql<number>`coalesce(sum(${feesTable.amount}::numeric) filter (where ${feesTable.status} = 'pending'), 0)`,
      totalOverdue: sql<number>`coalesce(sum(${feesTable.amount}::numeric) filter (where ${feesTable.status} = 'overdue'), 0)`,
    })
    .from(feesTable);

  const row = result[0]!;
  res.json({
    totalBilled: Number(row.totalBilled),
    totalCollected: Number(row.totalCollected),
    totalPending: Number(row.totalPending),
    totalOverdue: Number(row.totalOverdue),
  });
});

export default router;
