import {
  doc,
  setDoc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";

// ─────────────────────────────────────────────────────────
// USERS
// ─────────────────────────────────────────────────────────

export async function createUserProfile(uid: string, data: any) {
  await setDoc(doc(db, "users", uid), {
    ...data,
    createdAt: serverTimestamp(),
  });
}

export async function getUserProfile(uid: string) {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function updateUserProfile(uid: string, data: any) {
  await updateDoc(doc(db, "users", uid), { ...data, updatedAt: serverTimestamp() });
}

export async function getAllUsers() {
  const snap = await getDocs(collection(db, "users"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// ─────────────────────────────────────────────────────────
// STUDENTS
// ─────────────────────────────────────────────────────────

export async function addStudent(data: any) {
  const ref = await addDoc(collection(db, "students"), {
    ...data,
    status: data.status ?? "active",
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getStudents() {
  const snap = await getDocs(
    query(collection(db, "students"), orderBy("createdAt", "desc"))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getStudentsByClass(classId: string) {
  const snap = await getDocs(
    query(collection(db, "students"), where("classId", "==", classId))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getStudentsByDepartment(department: string) {
  const snap = await getDocs(
    query(collection(db, "students"), where("department", "==", department))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function updateStudent(id: string, data: any) {
  await updateDoc(doc(db, "students", id), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteStudent(id: string) {
  await deleteDoc(doc(db, "students", id));
}

// ─────────────────────────────────────────────────────────
// FACULTY
// ─────────────────────────────────────────────────────────

export async function addFacultyRecord(data: any) {
  const ref = await addDoc(collection(db, "faculty"), {
    ...data,
    status: data.status ?? "active",
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getFacultyList() {
  const snap = await getDocs(
    query(collection(db, "faculty"), orderBy("createdAt", "desc"))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function updateFacultyRecord(id: string, data: any) {
  await updateDoc(doc(db, "faculty", id), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteFacultyRecord(id: string) {
  await deleteDoc(doc(db, "faculty", id));
}

// ─────────────────────────────────────────────────────────
// ATTENDANCE
// ─────────────────────────────────────────────────────────

export async function markAttendance(data: any) {
  const ref = await addDoc(collection(db, "attendance"), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateAttendance(id: string, data: any) {
  await updateDoc(doc(db, "attendance", id), { ...data, updatedAt: serverTimestamp() });
}

export async function getAttendance(studentId?: string) {
  let q;
  if (studentId) {
    q = query(
      collection(db, "attendance"),
      where("studentId", "==", studentId),
      orderBy("date", "desc")
    );
  } else {
    q = query(collection(db, "attendance"), orderBy("date", "desc"), limit(200));
  }
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getAttendanceBySubject(subjectId: string, date?: string) {
  let q;
  if (date) {
    q = query(
      collection(db, "attendance"),
      where("subjectId", "==", subjectId),
      where("date", "==", date)
    );
  } else {
    q = query(
      collection(db, "attendance"),
      where("subjectId", "==", subjectId),
      orderBy("date", "desc"),
      limit(200)
    );
  }
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getAttendanceByClass(classId: string, date: string) {
  const q = query(
    collection(db, "attendance"),
    where("classId", "==", classId),
    where("date", "==", date)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getAttendanceSummary(studentId: string, month: string) {
  const snap = await getDocs(
    query(
      collection(db, "attendance"),
      where("studentId", "==", studentId),
      where("month", "==", month)
    )
  );
  const records = snap.docs.map((d) => d.data());
  const present = records.filter((r) => r.status === "present").length;
  const absent = records.filter((r) => r.status === "absent").length;
  const late = records.filter((r) => r.status === "late").length;
  const total = records.length;
  return {
    totalDays: total,
    present,
    absent,
    late,
    percentage: total > 0 ? Math.round((present / total) * 100) : 0,
  };
}

// ─────────────────────────────────────────────────────────
// SUBJECTS
// ─────────────────────────────────────────────────────────

export async function addSubject(data: any) {
  const ref = await addDoc(collection(db, "subjects"), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getSubjects(facultyId?: string) {
  let q;
  if (facultyId) {
    q = query(collection(db, "subjects"), where("facultyId", "==", facultyId));
  } else {
    q = query(collection(db, "subjects"), orderBy("createdAt", "desc"));
  }
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function updateSubject(id: string, data: any) {
  await updateDoc(doc(db, "subjects", id), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteSubject(id: string) {
  await deleteDoc(doc(db, "subjects", id));
}

// ─────────────────────────────────────────────────────────
// CLASSES
// ─────────────────────────────────────────────────────────

export async function addClass(data: any) {
  const ref = await addDoc(collection(db, "classes"), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getClasses() {
  const snap = await getDocs(
    query(collection(db, "classes"), orderBy("createdAt", "desc"))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function updateClass(id: string, data: any) {
  await updateDoc(doc(db, "classes", id), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteClass(id: string) {
  await deleteDoc(doc(db, "classes", id));
}

// ─────────────────────────────────────────────────────────
// MARKS / RESULTS
// ─────────────────────────────────────────────────────────

export async function addMarks(data: any) {
  const ref = await addDoc(collection(db, "marks"), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateMarks(id: string, data: any) {
  await updateDoc(doc(db, "marks", id), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteMarks(id: string) {
  await deleteDoc(doc(db, "marks", id));
}

export async function getMarks(studentId?: string) {
  let q;
  if (studentId) {
    q = query(
      collection(db, "marks"),
      where("studentId", "==", studentId),
      orderBy("createdAt", "desc")
    );
  } else {
    q = query(collection(db, "marks"), orderBy("createdAt", "desc"), limit(500));
  }
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getMarksBySubject(subjectId: string) {
  const q = query(
    collection(db, "marks"),
    where("subjectId", "==", subjectId),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// ─────────────────────────────────────────────────────────
// FEES
// ─────────────────────────────────────────────────────────

export async function addFee(data: any) {
  const ref = await addDoc(collection(db, "fees"), {
    ...data,
    status: data.status ?? "pending",
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getFees(studentId?: string) {
  let q;
  if (studentId) {
    q = query(collection(db, "fees"), where("studentId", "==", studentId), orderBy("createdAt", "desc"));
  } else {
    q = query(collection(db, "fees"), orderBy("createdAt", "desc"), limit(100));
  }
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function payFee(id: string) {
  await updateDoc(doc(db, "fees", id), {
    status: "paid",
    paidDate: new Date().toISOString().split("T")[0],
    updatedAt: serverTimestamp(),
  });
}

// ─────────────────────────────────────────────────────────
// LEAVE REQUESTS
// ─────────────────────────────────────────────────────────

export async function applyLeave(data: any) {
  const ref = await addDoc(collection(db, "leaveRequests"), {
    ...data,
    status: "pending",
    appliedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getLeaveRequests(userId?: string) {
  let q;
  if (userId) {
    q = query(collection(db, "leaveRequests"), where("userId", "==", userId), orderBy("appliedAt", "desc"));
  } else {
    q = query(collection(db, "leaveRequests"), orderBy("appliedAt", "desc"), limit(200));
  }
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getLeaveRequestsByClass(classId: string) {
  const q = query(
    collection(db, "leaveRequests"),
    where("classId", "==", classId),
    orderBy("appliedAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function updateLeaveStatus(id: string, status: string, reviewerNote?: string) {
  await updateDoc(doc(db, "leaveRequests", id), {
    status,
    reviewerNote: reviewerNote ?? "",
    reviewedAt: serverTimestamp(),
  });
}

// ─────────────────────────────────────────────────────────
// BONAFIDE REQUESTS
// ─────────────────────────────────────────────────────────

export async function applyBonafide(data: any) {
  const ref = await addDoc(collection(db, "bonafideRequests"), {
    ...data,
    status: "pending",
    appliedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getBonafideRequests(userId?: string) {
  let q;
  if (userId) {
    q = query(
      collection(db, "bonafideRequests"),
      where("userId", "==", userId),
      orderBy("appliedAt", "desc")
    );
  } else {
    q = query(collection(db, "bonafideRequests"), orderBy("appliedAt", "desc"), limit(100));
  }
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function updateBonafideStatus(id: string, status: string, adminNote?: string) {
  await updateDoc(doc(db, "bonafideRequests", id), {
    status,
    adminNote: adminNote ?? "",
    reviewedAt: serverTimestamp(),
  });
}

// ─────────────────────────────────────────────────────────
// NOTICES
// ─────────────────────────────────────────────────────────

export async function addNotice(data: any) {
  const ref = await addDoc(collection(db, "notices"), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getNotices(targetRole?: string) {
  let q;
  if (targetRole) {
    q = query(
      collection(db, "notices"),
      where("targetRole", "in", [targetRole, "all"]),
      orderBy("createdAt", "desc"),
      limit(50)
    );
  } else {
    q = query(collection(db, "notices"), orderBy("createdAt", "desc"), limit(50));
  }
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function deleteNotice(id: string) {
  await deleteDoc(doc(db, "notices", id));
}

// ─────────────────────────────────────────────────────────
// ACTIVITY LOGS
// ─────────────────────────────────────────────────────────

export async function addActivityLog(data: any) {
  await addDoc(collection(db, "activityLogs"), {
    ...data,
    timestamp: serverTimestamp(),
  });
}

export async function getActivityLogs(limitCount = 100) {
  const q = query(
    collection(db, "activityLogs"),
    orderBy("timestamp", "desc"),
    limit(limitCount)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// ─────────────────────────────────────────────────────────
// NOTIFICATIONS (legacy)
// ─────────────────────────────────────────────────────────

export async function getNotifications(userId: string) {
  const snap = await getDocs(
    query(
      collection(db, "notifications"),
      where("userId", "==", userId),
      orderBy("createdAt", "desc"),
      limit(50)
    )
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function markNotificationRead(id: string) {
  await updateDoc(doc(db, "notifications", id), { isRead: true });
}

export async function markAllNotificationsRead(userId: string) {
  const snap = await getDocs(
    query(collection(db, "notifications"), where("userId", "==", userId), where("isRead", "==", false))
  );
  await Promise.all(snap.docs.map((d) => updateDoc(d.ref, { isRead: true })));
}

export async function createNotification(data: any) {
  await addDoc(collection(db, "notifications"), {
    ...data,
    isRead: false,
    createdAt: serverTimestamp(),
  });
}

// ─────────────────────────────────────────────────────────
// DEPARTMENTS & COURSES (legacy)
// ─────────────────────────────────────────────────────────

export async function addDepartment(data: any) {
  const ref = await addDoc(collection(db, "departments"), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getDepartments() {
  const snap = await getDocs(collection(db, "departments"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function addCourse(data: any) {
  const ref = await addDoc(collection(db, "courses"), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getCourses() {
  const snap = await getDocs(collection(db, "courses"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function deleteCourse(id: string) {
  await deleteDoc(doc(db, "courses", id));
}

// ─────────────────────────────────────────────────────────
// DASHBOARD STATS
// ─────────────────────────────────────────────────────────

export async function getDashboardStats() {
  const [students, fees, leave, faculty, bonafide] = await Promise.all([
    getDocs(collection(db, "students")),
    getDocs(query(collection(db, "fees"), where("status", "==", "pending"))),
    getDocs(query(collection(db, "leaveRequests"), where("status", "==", "pending"))),
    getDocs(collection(db, "faculty")),
    getDocs(query(collection(db, "bonafideRequests"), where("status", "==", "pending"))),
  ]);

  return {
    totalStudents: students.size,
    totalFaculty: faculty.size,
    pendingFees: fees.docs.reduce((sum, d) => sum + (d.data().amount ?? 0), 0),
    activeLeaveRequests: leave.size,
    pendingBonafide: bonafide.size,
  };
}

export async function getFacultyDashboardStats(facultyId: string) {
  const [subjects, leave] = await Promise.all([
    getDocs(query(collection(db, "subjects"), where("facultyId", "==", facultyId))),
    getDocs(query(collection(db, "leaveRequests"), where("status", "==", "pending"))),
  ]);

  const today = new Date().toISOString().split("T")[0];
  const todayAtt = await getDocs(
    query(collection(db, "attendance"), where("date", "==", today), where("status", "==", "present"))
  );

  return {
    assignedSubjects: subjects.size,
    presentToday: todayAtt.size,
    pendingLeave: leave.size,
  };
}

export async function getStudentDashboardStats(studentId: string) {
  const [leave, bonafide, marks, att] = await Promise.all([
    getDocs(query(collection(db, "leaveRequests"), where("userId", "==", studentId), where("status", "==", "approved"))),
    getDocs(query(collection(db, "bonafideRequests"), where("userId", "==", studentId), where("status", "==", "pending"))),
    getDocs(query(collection(db, "marks"), where("studentId", "==", studentId))),
    getDocs(query(collection(db, "attendance"), where("studentId", "==", studentId))),
  ]);

  const marksList = marks.docs.map((d) => d.data());
  const avgMarks = marksList.length > 0
    ? Math.round(marksList.reduce((s, m: any) => s + Number(m.marks || 0), 0) / marksList.length)
    : 0;

  const attList = att.docs.map((d) => d.data());
  const present = attList.filter((a: any) => a.status === "present").length;
  const attPct = attList.length > 0 ? Math.round((present / attList.length) * 100) : 0;

  return {
    attendancePercent: attPct,
    averageMarks: avgMarks,
    approvedLeaves: leave.size,
    pendingRequests: bonafide.size,
  };
}
