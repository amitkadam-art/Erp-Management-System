import { Router, type IRouter } from "express";
import { eq, ilike, and, sql } from "drizzle-orm";
import { db, studentsTable, usersTable, departmentsTable } from "@workspace/db";
import {
  ListStudentsQueryParams,
  CreateStudentBody,
  UpdateStudentBody,
  GetStudentParams,
  UpdateStudentParams,
  DeleteStudentParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

// GET /students
router.get("/students", async (req, res): Promise<void> => {
  const parsed = ListStudentsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { departmentId, search, page = 1, limit = 20 } = parsed.data;
  const offset = (page - 1) * limit;

  const conditions: any[] = [];
  if (departmentId) conditions.push(eq(studentsTable.departmentId, departmentId));
  if (search) {
    conditions.push(ilike(usersTable.name, `%${search}%`));
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const rows = await db
    .select({
      id: studentsTable.id,
      userId: studentsTable.userId,
      rollNumber: studentsTable.rollNumber,
      departmentId: studentsTable.departmentId,
      courseId: studentsTable.courseId,
      semester: studentsTable.semester,
      guardianName: studentsTable.guardianName,
      guardianPhone: studentsTable.guardianPhone,
      admissionDate: studentsTable.admissionDate,
      createdAt: studentsTable.createdAt,
      user: {
        id: usersTable.id,
        clerkId: usersTable.clerkId,
        email: usersTable.email,
        name: usersTable.name,
        role: usersTable.role,
        phone: usersTable.phone,
        address: usersTable.address,
        departmentId: usersTable.departmentId,
        designation: usersTable.designation,
        qualification: usersTable.qualification,
        avatarUrl: usersTable.avatarUrl,
        isActive: usersTable.isActive,
        createdAt: usersTable.createdAt,
      },
      department: {
        id: departmentsTable.id,
        name: departmentsTable.name,
        code: departmentsTable.code,
        headId: departmentsTable.headId,
        description: departmentsTable.description,
        createdAt: departmentsTable.createdAt,
      },
    })
    .from(studentsTable)
    .leftJoin(usersTable, eq(studentsTable.userId, usersTable.id))
    .leftJoin(departmentsTable, eq(studentsTable.departmentId, departmentsTable.id))
    .where(where)
    .limit(limit)
    .offset(offset)
    .orderBy(studentsTable.createdAt);

  const countResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(studentsTable)
    .leftJoin(usersTable, eq(studentsTable.userId, usersTable.id))
    .where(where);

  res.json({ students: rows, total: Number(countResult[0]?.count ?? 0) });
});

// POST /students
router.post("/students", async (req, res): Promise<void> => {
  const parsed = CreateStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [student] = await db.insert(studentsTable).values(parsed.data).returning();
  res.status(201).json(student);
});

// GET /students/:id
router.get("/students/:id", async (req, res): Promise<void> => {
  const params = GetStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .select({
      id: studentsTable.id,
      userId: studentsTable.userId,
      rollNumber: studentsTable.rollNumber,
      departmentId: studentsTable.departmentId,
      courseId: studentsTable.courseId,
      semester: studentsTable.semester,
      guardianName: studentsTable.guardianName,
      guardianPhone: studentsTable.guardianPhone,
      admissionDate: studentsTable.admissionDate,
      createdAt: studentsTable.createdAt,
      user: {
        id: usersTable.id,
        clerkId: usersTable.clerkId,
        email: usersTable.email,
        name: usersTable.name,
        role: usersTable.role,
        phone: usersTable.phone,
        address: usersTable.address,
        departmentId: usersTable.departmentId,
        designation: usersTable.designation,
        qualification: usersTable.qualification,
        avatarUrl: usersTable.avatarUrl,
        isActive: usersTable.isActive,
        createdAt: usersTable.createdAt,
      },
      department: {
        id: departmentsTable.id,
        name: departmentsTable.name,
        code: departmentsTable.code,
        headId: departmentsTable.headId,
        description: departmentsTable.description,
        createdAt: departmentsTable.createdAt,
      },
    })
    .from(studentsTable)
    .leftJoin(usersTable, eq(studentsTable.userId, usersTable.id))
    .leftJoin(departmentsTable, eq(studentsTable.departmentId, departmentsTable.id))
    .where(eq(studentsTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  res.json(row);
});

// PATCH /students/:id
router.patch("/students/:id", async (req, res): Promise<void> => {
  const params = UpdateStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [student] = await db.update(studentsTable).set(parsed.data).where(eq(studentsTable.id, params.data.id)).returning();
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  res.json(student);
});

// DELETE /students/:id
router.delete("/students/:id", async (req, res): Promise<void> => {
  const params = DeleteStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.delete(studentsTable).where(eq(studentsTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
