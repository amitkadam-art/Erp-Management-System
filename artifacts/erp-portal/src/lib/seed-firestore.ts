import {
  addDepartment,
  addCourse,
  addStudent,
  addFee,
  markAttendance,
} from "./firestore";

export async function seedInitialFirestoreData() {
  console.log("Seeding initial Firestore data...");

  try {
    const deptCs = await addDepartment({
      name: "Computer Science & Engineering",
      code: "CSE",
      description: "Department of Computer Science and Engineering",
    });

    const deptEe = await addDepartment({
      name: "Electrical Engineering",
      code: "EE",
      description: "Department of Electrical and Electronics Engineering",
    });

    await addCourse({
      name: "Data Structures & Algorithms",
      code: "CS201",
      departmentId: deptCs,
      duration: "4",
      description: "Core computer science course on algorithms and data structures.",
    });

    await addCourse({
      name: "Database Management Systems",
      code: "CS301",
      departmentId: deptCs,
      duration: "4",
      description: "Relational databases, SQL, and database normalization.",
    });

    await addCourse({
      name: "Circuit Theory",
      code: "EE101",
      departmentId: deptEe,
      duration: "3",
      description: "Introduction to electric circuits and signal analysis.",
    });

    const student1Id = await addStudent({
      name: "Alice Johnson",
      email: "alice@student.edu",
      rollNumber: "CSE-2024-001",
      department: "Computer Science & Engineering",
      semester: 4,
      guardianName: "Robert Johnson",
      guardianPhone: "+1 (555) 234-5678",
      admissionDate: "2024-08-15",
    });

    const student2Id = await addStudent({
      name: "Bob Smith",
      email: "bob@student.edu",
      rollNumber: "CSE-2024-002",
      department: "Computer Science & Engineering",
      semester: 4,
      guardianName: "Mary Smith",
      guardianPhone: "+1 (555) 345-6789",
      admissionDate: "2024-08-15",
    });

    await addFee({
      studentId: student1Id,
      studentName: "Alice Johnson",
      amount: 1500,
      type: "Semester Tuition Fee",
      dueDate: "2026-09-01",
      status: "pending",
      semester: "Sem 4",
    });

    await addFee({
      studentId: student2Id,
      studentName: "Bob Smith",
      amount: 1500,
      type: "Semester Tuition Fee",
      dueDate: "2026-09-01",
      paidDate: "2026-07-20",
      status: "paid",
      semester: "Sem 4",
    });

    const today = new Date().toISOString().split("T")[0];
    await markAttendance({
      studentId: student1Id,
      studentName: "Alice Johnson",
      date: today,
      status: "present",
      remarks: "On time",
    });

    await markAttendance({
      studentId: student2Id,
      studentName: "Bob Smith",
      date: today,
      status: "present",
      remarks: "On time",
    });

    console.log("Seeding completed successfully!");
    return { success: true };
  } catch (error) {
    console.error("Seeding failed:", error);
    throw error;
  }
}
