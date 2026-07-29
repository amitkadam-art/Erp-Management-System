import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getAttendance, markAttendance, getStudents } from "@/lib/firestore";
import { useAuth } from "@/lib/auth-context";
import { ProtectedLayout } from "@/components/protected-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { ClipboardCheck, TrendingUp, Users, AlertCircle, CheckCircle2, XCircle, Clock } from "lucide-react";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  present: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200",
  absent: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  late: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  excused: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
};

const statusIcons: Record<string, React.ReactNode> = {
  present: <CheckCircle2 className="h-3 w-3" />,
  absent: <XCircle className="h-3 w-3" />,
  late: <Clock className="h-3 w-3" />,
  excused: <AlertCircle className="h-3 w-3" />,
};

export default function Attendance() {
  const { user, isAdmin, isFaculty, isStudent } = useAuth();
  const [selectedStudent, setSelectedStudent] = useState<string>("all");
  const [students, setStudents] = useState<any[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    setIsLoading(true);
    try {
      if (isStudent) {
        // Students see only their own attendance
        const attList = await getAttendance(user?.uid);
        setAttendanceRecords(attList);
      } else {
        const [studentList, attList] = await Promise.all([
          getStudents(),
          getAttendance(selectedStudent !== "all" ? selectedStudent : undefined),
        ]);
        setStudents(studentList);
        setAttendanceRecords(attList);
      }
    } catch {
      setAttendanceRecords([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedStudent, user?.uid, isStudent]);

  const handleMark = async (studentId: string, studentName: string, status: string) => {
    try {
      await markAttendance({
        studentId,
        studentName,
        date: new Date().toISOString().split("T")[0],
        status,
      });
      toast.success(`Marked ${studentName} as ${status}`);
      loadData();
    } catch {
      toast.error("Failed to mark attendance");
    }
  };

  const presentCount = attendanceRecords.filter((r) => r.status === "present").length;
  const absentCount = attendanceRecords.filter((r) => r.status === "absent").length;
  const totalCount = attendanceRecords.length;
  const percentage = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

  return (
    <ProtectedLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">
            {isStudent ? "My Attendance Record" : "Attendance Management"}
          </h1>
          <p className="text-muted-foreground">
            {isStudent
              ? "View your personal attendance history and percentage"
              : "Track and mark student attendance records"}
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Days", value: totalCount, icon: ClipboardCheck, color: "text-blue-500" },
            { label: "Present", value: presentCount, icon: CheckCircle2, color: "text-emerald-500" },
            { label: "Absent", value: absentCount, icon: XCircle, color: "text-red-500" },
            { label: "Attendance %", value: `${percentage}%`, icon: TrendingUp, color: "text-violet-500" },
          ].map((stat) => (
            <Card key={stat.label}>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className={`rounded-lg bg-muted p-2 ${stat.color}`}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Records & Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5" />
              {isStudent ? "Attendance Logs" : "Student Attendance Records"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!isStudent && (
              <div className="flex gap-3">
                <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                  <SelectTrigger className="w-60">
                    <SelectValue placeholder="All Students" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Students</SelectItem>
                    {students.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name || s.rollNumber}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    {!isStudent && <TableHead>Student</TableHead>}
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: isStudent ? 2 : 3 }).map((_, j) => (
                          <TableCell key={j}><Skeleton className="h-4 w-24" /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : attendanceRecords.length > 0 ? (
                    attendanceRecords.map((r) => (
                      <TableRow key={r.id}>
                        {!isStudent && (
                          <TableCell className="font-medium">{r.studentName || `Student #${r.studentId}`}</TableCell>
                        )}
                        <TableCell>{r.date}</TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[r.status] ?? ""}`}>
                            {statusIcons[r.status]}
                            {r.status}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={isStudent ? 2 : 3} className="py-8 text-center text-muted-foreground">
                        No attendance records found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Quick Mark Attendance - Only for Admin & Faculty */}
            {!isStudent && (isAdmin || isFaculty) && students.length > 0 && (
              <div className="pt-4">
                <h3 className="mb-3 font-semibold text-sm">Quick Mark Today's Attendance</h3>
                <div className="space-y-2">
                  {students.slice(0, 5).map((s) => (
                    <div key={s.id} className="flex items-center justify-between rounded-lg border p-3">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">{s.name || s.rollNumber}</span>
                      </div>
                      <div className="flex gap-1">
                        {(["present", "absent", "late", "excused"] as const).map((status) => (
                          <Button
                            key={status}
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs capitalize"
                            onClick={() => handleMark(s.id, s.name || s.rollNumber, status)}
                          >
                            {status}
                          </Button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </ProtectedLayout>
  );
}
