import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, resultsTable } from "@workspace/db";
import {
  ListResultsQueryParams,
  CreateResultBody,
  UpdateResultBody,
  UpdateResultParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

// GET /results
router.get("/results", async (req, res): Promise<void> => {
  const parsed = ListResultsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { studentId, courseId, semester } = parsed.data;
  const conditions: any[] = [];

  if (studentId) conditions.push(eq(resultsTable.studentId, studentId));
  if (courseId) conditions.push(eq(resultsTable.courseId, courseId));
  if (semester) conditions.push(eq(resultsTable.semester, semester));

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const results = await db.select().from(resultsTable).where(where).orderBy(resultsTable.createdAt);

  res.json(results);
});

// POST /results
router.post("/results", async (req, res): Promise<void> => {
  const parsed = CreateResultBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [result] = await db.insert(resultsTable).values(parsed.data).returning();
  res.status(201).json(result);
});

// PATCH /results/:id
router.patch("/results/:id", async (req, res): Promise<void> => {
  const params = UpdateResultParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateResultBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [result] = await db.update(resultsTable).set(parsed.data).where(eq(resultsTable.id, params.data.id)).returning();
  if (!result) {
    res.status(404).json({ error: "Result not found" });
    return;
  }

  res.json(result);
});

export default router;
