import { Router, type IRouter } from "express";
import { eq, ilike, and, sql } from "drizzle-orm";
import { db, facultyTable, usersTable, departmentsTable } from "@workspace/db";
import {
  ListFacultyQueryParams,
  CreateFacultyBody,
  UpdateFacultyBody,
  GetFacultyParams,
  UpdateFacultyParams,
  DeleteFacultyParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const facultySelect = {
  id: facultyTable.id,
  userId: facultyTable.userId,
  employeeId: facultyTable.employeeId,
  departmentId: facultyTable.departmentId,
  specialization: facultyTable.specialization,
  experience: facultyTable.experience,
  joiningDate: facultyTable.joiningDate,
  salary: facultyTable.salary,
  createdAt: facultyTable.createdAt,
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
};

// GET /faculty
router.get("/faculty", async (req, res): Promise<void> => {
  const parsed = ListFacultyQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { departmentId, search, page = 1, limit = 20 } = parsed.data;
  const offset = (page - 1) * limit;

  const conditions: any[] = [];
  if (departmentId) conditions.push(eq(facultyTable.departmentId, departmentId));
  if (search) conditions.push(ilike(usersTable.name, `%${search}%`));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [rows, countResult] = await Promise.all([
    db.select(facultySelect).from(facultyTable)
      .leftJoin(usersTable, eq(facultyTable.userId, usersTable.id))
      .leftJoin(departmentsTable, eq(facultyTable.departmentId, departmentsTable.id))
      .where(where).limit(limit).offset(offset).orderBy(facultyTable.createdAt),
    db.select({ count: sql<number>`count(*)` }).from(facultyTable)
      .leftJoin(usersTable, eq(facultyTable.userId, usersTable.id))
      .where(where),
  ]);

  res.json({ faculty: rows, total: Number(countResult[0]?.count ?? 0) });
});

// POST /faculty
router.post("/faculty", async (req, res): Promise<void> => {
  const parsed = CreateFacultyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [faculty] = await db.insert(facultyTable).values(parsed.data).returning();
  res.status(201).json(faculty);
});

// GET /faculty/:id
router.get("/faculty/:id", async (req, res): Promise<void> => {
  const params = GetFacultyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db.select(facultySelect).from(facultyTable)
    .leftJoin(usersTable, eq(facultyTable.userId, usersTable.id))
    .leftJoin(departmentsTable, eq(facultyTable.departmentId, departmentsTable.id))
    .where(eq(facultyTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Faculty not found" });
    return;
  }

  res.json(row);
});

// PATCH /faculty/:id
router.patch("/faculty/:id", async (req, res): Promise<void> => {
  const params = UpdateFacultyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateFacultyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [faculty] = await db.update(facultyTable).set(parsed.data).where(eq(facultyTable.id, params.data.id)).returning();
  if (!faculty) {
    res.status(404).json({ error: "Faculty not found" });
    return;
  }

  res.json(faculty);
});

// DELETE /faculty/:id
router.delete("/faculty/:id", async (req, res): Promise<void> => {
  const params = DeleteFacultyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.delete(facultyTable).where(eq(facultyTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
