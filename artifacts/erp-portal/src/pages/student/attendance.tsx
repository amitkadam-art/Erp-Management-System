import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { getAttendance } from "@/lib/firestore";
import { StudentLayout } from "@/components/student-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { ClipboardCheck, CheckCircle2, XCircle, Clock } from "lucide-react";

export default function StudentAttendance() {
  const { user } = useAuth();
  const [records, setRecords] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (!user?.uid) return;
      try {
        const list = await getAttendance(user.uid);
        setRecords(list);
      } catch {
        // quiet
      } finally {
        setIsLoading(false);
      }
    })();
  }, [user?.uid]);

  const present = records.filter((r) => r.status === "present").length;
  const absent = records.filter((r) => r.status === "absent").length;
  const late = records.filter((r) => r.status === "late").length;
  const total = records.length;
  const pct = total > 0 ? Math.round((present / total) * 100) : 0;

  const statusColor: Record<string, string> = {
    present: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    absent:  "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
    late:    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  };

  return (
    <StudentLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">My Attendance</h1>
          <p className="text-muted-foreground">Detailed view of your class attendance records</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <Card>
            <CardContent className="pt-5 pb-5">
              <p className={`text-3xl font-bold ${pct >= 75 ? "text-emerald-600" : "text-red-600"}`}>{pct}%</p>
              <p className="text-xs text-muted-foreground">Overall Attendance</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5 pb-5 flex items-center gap-3">
              <CheckCircle2 className="h-8 w-8 text-emerald-500" />
              <div><p className="text-2xl font-bold">{present}</p><p className="text-xs text-muted-foreground">Days Present</p></div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5 pb-5 flex items-center gap-3">
              <XCircle className="h-8 w-8 text-red-500" />
              <div><p className="text-2xl font-bold">{absent}</p><p className="text-xs text-muted-foreground">Days Absent</p></div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5 pb-5 flex items-center gap-3">
              <Clock className="h-8 w-8 text-amber-500" />
              <div><p className="text-2xl font-bold">{late}</p><p className="text-xs text-muted-foreground">Days Late</p></div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><ClipboardCheck className="h-4 w-4" />Attendance History</CardTitle></CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>{Array.from({ length: 3 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>
                    ))}</TableRow>
                  )) : records.length > 0 ? records.map((r: any) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.date}</TableCell>
                      <TableCell>{r.subjectName || r.subject || "General"}</TableCell>
                      <TableCell>
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium capitalize ${statusColor[r.status] || ""}`}>
                          {r.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow><TableCell colSpan={3} className="py-8 text-center text-muted-foreground">No attendance records found yet.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </StudentLayout>
  );
}
