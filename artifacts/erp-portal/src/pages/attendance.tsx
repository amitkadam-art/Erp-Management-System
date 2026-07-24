import { useState } from "react";
import { motion } from "framer-motion";
import { useListAttendance, useGetAttendanceSummary, useMarkAttendance, useListStudents, getListAttendanceQueryKey, getGetAttendanceSummaryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ProtectedLayout } from "@/components/protected-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { ClipboardCheck, TrendingUp, Users, AlertCircle, CheckCircle2, XCircle, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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
  const [selectedStudent, setSelectedStudent] = useState<string>("all");
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().slice(0, 7));
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: studentsData } = useListStudents({});
  const { data: attendanceData, isLoading } = useListAttendance({
    studentId: selectedStudent !== "all" ? Number(selectedStudent) : undefined,
    month: selectedMonth,
  });
  const { data: summary } = useGetAttendanceSummary({
    studentId: selectedStudent !== "all" ? Number(selectedStudent) : undefined,
    month: selectedMonth,
  });
  const markAttendance = useMarkAttendance();

  const handleMark = async (studentId: number, status: "present" | "absent" | "late" | "excused") => {
    try {
      await markAttendance.mutateAsync({
        data: { studentId, date: new Date().toISOString().split("T")[0], status },
      });
      await queryClient.invalidateQueries({ queryKey: getListAttendanceQueryKey({}) });
      await queryClient.invalidateQueries({ queryKey: getGetAttendanceSummaryQueryKey({}) });
      toast({ title: "Attendance marked", description: `Marked as ${status} successfully.` });
    } catch {
      toast({ title: "Error", description: "Failed to mark attendance.", variant: "destructive" });
    }
  };

  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    return d.toISOString().slice(0, 7);
  });

  return (
    <ProtectedLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Attendance</h1>
          <p className="text-muted-foreground">Track and manage attendance records</p>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Days", value: summary?.totalDays ?? 0, icon: ClipboardCheck, color: "text-blue-500" },
            { label: "Present", value: summary?.present ?? 0, icon: CheckCircle2, color: "text-emerald-500" },
            { label: "Absent", value: summary?.absent ?? 0, icon: XCircle, color: "text-red-500" },
            { label: "Attendance %", value: `${summary?.percentage ?? 0}%`, icon: TrendingUp, color: "text-violet-500" },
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

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5" />
              Attendance Records
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Students" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Students</SelectItem>
                  {studentsData?.students?.map((s: any) => (
                    <SelectItem key={s.id} value={String(s.id)}>
                      {s.user?.name ?? s.rollNumber}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {months.map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Remarks</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading
                    ? Array.from({ length: 5 }).map((_, i) => (
                        <TableRow key={i}>
                          {Array.from({ length: 4 }).map((_, j) => (
                            <TableCell key={j}><Skeleton className="h-4 w-24" /></TableCell>
                          ))}
                        </TableRow>
                      ))
                    : attendanceData && (attendanceData as any[]).length > 0
                    ? (attendanceData as any[]).map((r: any) => (
                        <TableRow key={r.id}>
                          <TableCell className="font-medium">Student #{r.studentId}</TableCell>
                          <TableCell>{r.date}</TableCell>
                          <TableCell>
                            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[r.status] ?? ""}`}>
                              {statusIcons[r.status]}
                              {r.status}
                            </span>
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">{r.remarks ?? "—"}</TableCell>
                        </TableRow>
                      ))
                    : (
                        <TableRow>
                          <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                            No attendance records found for the selected period.
                          </TableCell>
                        </TableRow>
                      )}
                </TableBody>
              </Table>
            </div>

            {/* Quick Mark Today */}
            {studentsData?.students && (studentsData.students as any[]).length > 0 && (
              <div>
                <h3 className="mb-3 font-semibold">Mark Today's Attendance</h3>
                <div className="space-y-2">
                  {(studentsData.students as any[]).slice(0, 5).map((s: any) => (
                    <div key={s.id} className="flex items-center justify-between rounded-lg border p-3">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">{s.user?.name ?? s.rollNumber}</span>
                        <span className="text-xs text-muted-foreground">{s.rollNumber}</span>
                      </div>
                      <div className="flex gap-1">
                        {(["present", "absent", "late", "excused"] as const).map((status) => (
                          <Button
                            key={status}
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs capitalize"
                            onClick={() => handleMark(s.id, status)}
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
