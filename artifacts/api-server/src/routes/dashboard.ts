import { Router, type IRouter } from "express";
import { sql, eq } from "drizzle-orm";
import { db, usersTable, studentsTable, facultyTable, departmentsTable, coursesTable, leaveRequestsTable, feesTable, notificationsTable, attendanceTable, activitiesTable } from "@workspace/db";
import { GetRecentActivityQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

// GET /dashboard/stats
router.get("/dashboard/stats", async (_req, res): Promise<void> => {
  const [
    studentsResult,
    facultyResult,
    staffResult,
    departmentsResult,
    coursesResult,
    leaveResult,
    feesResult,
    notifResult,
    attendResult,
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(studentsTable),
    db.select({ count: sql<number>`count(*)` }).from(facultyTable),
    db.select({ count: sql<number>`count(*)` }).from(usersTable).where(eq(usersTable.role, "staff")),
    db.select({ count: sql<number>`count(*)` }).from(departmentsTable),
    db.select({ count: sql<number>`count(*)` }).from(coursesTable),
    db.select({ count: sql<number>`count(*)` }).from(leaveRequestsTable).where(eq(leaveRequestsTable.status, "pending")),
    db.select({ total: sql<number>`coalesce(sum(amount::numeric) filter (where status = 'pending'), 0)` }).from(feesTable),
    db.select({ count: sql<number>`count(*)` }).from(notificationsTable).where(eq(notificationsTable.isRead, false)),
    db
      .select({
        total: sql<number>`count(*)`,
        present: sql<number>`count(*) filter (where status = 'present')`,
      })
      .from(attendanceTable)
      .where(sql`date = current_date`),
  ]);

  const totalToday = Number(attendResult[0]?.total ?? 0);
  const presentToday = Number(attendResult[0]?.present ?? 0);
  const todayAttendanceRate = totalToday > 0 ? Math.round((presentToday / totalToday) * 100 * 10) / 10 : 0;

  res.json({
    totalStudents: Number(studentsResult[0]?.count ?? 0),
    totalFaculty: Number(facultyResult[0]?.count ?? 0),
    totalStaff: Number(staffResult[0]?.count ?? 0),
    totalDepartments: Number(departmentsResult[0]?.count ?? 0),
    totalCourses: Number(coursesResult[0]?.count ?? 0),
    activeLeaveRequests: Number(leaveResult[0]?.count ?? 0),
    pendingFees: Number(feesResult[0]?.total ?? 0),
    todayAttendanceRate,
    unreadNotifications: Number(notifResult[0]?.count ?? 0),
  });
});

// GET /dashboard/activity
router.get("/dashboard/activity", async (req, res): Promise<void> => {
  const parsed = GetRecentActivityQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const limit = parsed.data.limit ?? 20;
  const activities = await db
    .select()
    .from(activitiesTable)
    .orderBy(sql`${activitiesTable.createdAt} desc`)
    .limit(limit);

  res.json(activities);
});

// GET /dashboard/attendance-trend
router.get("/dashboard/attendance-trend", async (_req, res): Promise<void> => {
  const result = await db.execute(sql`
    SELECT
      to_char(date::date, 'YYYY-MM') as month,
      count(*) filter (where status = 'present') as present,
      count(*) filter (where status = 'absent') as absent,
      count(*) as total
    FROM attendance
    WHERE date::date >= current_date - interval '6 months'
    GROUP BY to_char(date::date, 'YYYY-MM')
    ORDER BY month
  `);

  res.json(result.rows.map((r: any) => ({
    month: r.month,
    present: Number(r.present),
    absent: Number(r.absent),
    total: Number(r.total),
  })));
});

// GET /dashboard/fee-trend
router.get("/dashboard/fee-trend", async (_req, res): Promise<void> => {
  const result = await db.execute(sql`
    SELECT
      to_char(due_date::date, 'YYYY-MM') as month,
      coalesce(sum(paid_amount::numeric) filter (where status in ('paid', 'partial')), 0) as collected,
      coalesce(sum(amount::numeric) filter (where status = 'pending'), 0) as pending
    FROM fees
    WHERE due_date::date >= current_date - interval '6 months'
    GROUP BY to_char(due_date::date, 'YYYY-MM')
    ORDER BY month
  `);

  res.json(result.rows.map((r: any) => ({
    month: r.month,
    collected: Number(r.collected),
    pending: Number(r.pending),
  })));
});

export default router;
