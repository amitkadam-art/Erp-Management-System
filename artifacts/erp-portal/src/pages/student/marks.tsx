import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { getMarks } from "@/lib/firestore";
import { StudentLayout } from "@/components/student-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Award } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export default function StudentMarks() {
  const { user } = useAuth();
  const [marks, setMarks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (!user?.uid) return;
      try {
        const list = await getMarks(user.uid);
        setMarks(list);
      } catch {
        // quiet
      } finally {
        setIsLoading(false);
      }
    })();
  }, [user?.uid]);

  const chartData = marks.map((m) => ({
    subject: m.subject || "Subject",
    marks: Number(m.marks || 0),
  }));

  const avgMarks = marks.length > 0
    ? Math.round(marks.reduce((s, m) => s + Number(m.marks || 0), 0) / marks.length)
    : 0;

  return (
    <StudentLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Marks & Grades</h1>
          <p className="text-muted-foreground">Subject-wise marks and academic performance</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="pt-5 pb-5 flex items-center gap-3">
              <Award className="h-8 w-8 text-blue-500" />
              <div><p className="text-3xl font-bold">{avgMarks}/100</p><p className="text-xs text-muted-foreground">Average Score</p></div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5 pb-5 flex items-center gap-3">
              <FileText className="h-8 w-8 text-emerald-500" />
              <div><p className="text-3xl font-bold">{marks.length}</p><p className="text-xs text-muted-foreground">Subjects Evaluated</p></div>
            </CardContent>
          </Card>
        </div>

        {chartData.length > 0 && (
          <Card>
            <CardHeader><CardTitle className="text-base">Subject Performance Chart</CardTitle></CardHeader>
            <CardContent>
              <div className="h-60 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="subject" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Bar dataKey="marks" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><FileText className="h-4 w-4" />Subject Marks Breakdown</CardTitle></CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Subject</TableHead>
                    <TableHead>Exam Type</TableHead>
                    <TableHead>Marks Obtained</TableHead>
                    <TableHead>Grade</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>{Array.from({ length: 4 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>
                    ))}</TableRow>
                  )) : marks.length > 0 ? marks.map((m: any) => {
                    const pct = Math.round((Number(m.marks) / Number(m.maxMarks || 100)) * 100);
                    const grade = pct >= 90 ? "O" : pct >= 80 ? "A+" : pct >= 70 ? "A" : pct >= 60 ? "B+" : pct >= 50 ? "B" : "F";
                    return (
                      <TableRow key={m.id}>
                        <TableCell className="font-medium">{m.subject || "—"}</TableCell>
                        <TableCell>{m.examType || "Internal"}</TableCell>
                        <TableCell className="font-semibold">{m.marks} / {m.maxMarks || 100}</TableCell>
                        <TableCell className={`font-bold ${pct >= 70 ? "text-emerald-600" : pct >= 50 ? "text-amber-600" : "text-red-600"}`}>{grade}</TableCell>
                      </TableRow>
                    );
                  }) : (
                    <TableRow><TableCell colSpan={4} className="py-8 text-center text-muted-foreground">No marks uploaded yet.</TableCell></TableRow>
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
