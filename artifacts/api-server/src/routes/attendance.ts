import { Router, type IRouter } from "express";
import { eq, and, sql } from "drizzle-orm";
import { db, attendanceTable } from "@workspace/db";
import {
  ListAttendanceQueryParams,
  MarkAttendanceBody,
  GetAttendanceSummaryQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

// GET /attendance
router.get("/attendance", async (req, res): Promise<void> => {
  const parsed = ListAttendanceQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { studentId, facultyId, date, month } = parsed.data;
  const conditions: any[] = [];

  if (studentId) conditions.push(eq(attendanceTable.studentId, studentId));
  if (facultyId) conditions.push(eq(attendanceTable.facultyId, facultyId));
  if (date) conditions.push(eq(attendanceTable.date, date));
  if (month) {
    conditions.push(sql`to_char(${attendanceTable.date}::date, 'YYYY-MM') = ${month}`);
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const records = await db.select().from(attendanceTable).where(where).orderBy(attendanceTable.date);

  res.json(records);
});

// POST /attendance
router.post("/attendance", async (req, res): Promise<void> => {
  const parsed = MarkAttendanceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [record] = await db.insert(attendanceTable).values(parsed.data).returning();
  res.status(201).json(record);
});

// GET /attendance/summary
router.get("/attendance/summary", async (req, res): Promise<void> => {
  const parsed = GetAttendanceSummaryQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { studentId, month } = parsed.data;
  const conditions: any[] = [];

  if (studentId) conditions.push(eq(attendanceTable.studentId, studentId));
  if (month) conditions.push(sql`to_char(${attendanceTable.date}::date, 'YYYY-MM') = ${month}`);

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const result = await db
    .select({
      total: sql<number>`count(*)`,
      present: sql<number>`count(*) filter (where ${attendanceTable.status} = 'present')`,
      absent: sql<number>`count(*) filter (where ${attendanceTable.status} = 'absent')`,
      late: sql<number>`count(*) filter (where ${attendanceTable.status} = 'late')`,
      excused: sql<number>`count(*) filter (where ${attendanceTable.status} = 'excused')`,
    })
    .from(attendanceTable)
    .where(where);

  const row = result[0]!;
  const totalDays = Number(row.total);
  const present = Number(row.present);
  const absent = Number(row.absent);
  const late = Number(row.late);
  const excused = Number(row.excused);
  const percentage = totalDays > 0 ? Math.round((present / totalDays) * 100 * 10) / 10 : 0;

  res.json({ totalDays, present, absent, late, excused, percentage });
});

export default router;
