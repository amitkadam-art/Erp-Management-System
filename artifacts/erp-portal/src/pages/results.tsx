import { motion } from "framer-motion";
import { useListResults, useListStudents, useListCourses } from "@workspace/api-client-react";
import { useState } from "react";
import { ProtectedLayout } from "@/components/protected-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Award, TrendingUp, Users } from "lucide-react";

const gradeColor: Record<string, string> = {
  "A+": "text-emerald-600 font-bold",
  "A": "text-emerald-500 font-bold",
  "B+": "text-blue-600 font-semibold",
  "B": "text-blue-500 font-semibold",
  "C": "text-amber-600",
  "D": "text-orange-600",
  "F": "text-red-600 font-bold",
};

export default function Results() {
  const [studentId, setStudentId] = useState<string>("all");
  const [courseId, setCourseId] = useState<string>("all");
  const [semester, setSemester] = useState<string>("all");

  const { data: studentsData } = useListStudents({});
  const { data: coursesData } = useListCourses({});
  const { data: results, isLoading } = useListResults({
    studentId: studentId !== "all" ? Number(studentId) : undefined,
    courseId: courseId !== "all" ? Number(courseId) : undefined,
    semester: semester !== "all" ? Number(semester) : undefined,
  });

  const list = (results as any[]) ?? [];
  const avgMarks = list.length > 0
    ? Math.round(list.reduce((s, r) => s + Number(r.marksObtained) / Number(r.totalMarks) * 100, 0) / list.length)
    : 0;

  return (
    <ProtectedLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Results</h1>
          <p className="text-muted-foreground">View and manage exam results and grades</p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card><CardContent className="pt-6 flex items-center gap-3">
            <div className="rounded-lg bg-muted p-2 text-blue-500"><FileText className="h-5 w-5" /></div>
            <div><p className="text-sm text-muted-foreground">Total Records</p><p className="text-2xl font-bold">{list.length}</p></div>
          </CardContent></Card>
          <Card><CardContent className="pt-6 flex items-center gap-3">
            <div className="rounded-lg bg-muted p-2 text-emerald-500"><TrendingUp className="h-5 w-5" /></div>
            <div><p className="text-sm text-muted-foreground">Avg Score</p><p className="text-2xl font-bold">{avgMarks}%</p></div>
          </CardContent></Card>
          <Card><CardContent className="pt-6 flex items-center gap-3">
            <div className="rounded-lg bg-muted p-2 text-violet-500"><Award className="h-5 w-5" /></div>
            <div><p className="text-sm text-muted-foreground">Top Grade</p><p className="text-2xl font-bold">{list.find((r) => r.grade === "A+") ? "A+" : list[0]?.grade ?? "—"}</p></div>
          </CardContent></Card>
        </div>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5" />Results</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {/* Filters */}
            <div className="flex flex-wrap gap-3">
              <Select value={studentId} onValueChange={setStudentId}>
                <SelectTrigger className="w-48"><SelectValue placeholder="All Students" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Students</SelectItem>
                  {studentsData?.students?.map((s: any) => (
                    <SelectItem key={s.id} value={String(s.id)}>{s.user?.name ?? s.rollNumber}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={courseId} onValueChange={setCourseId}>
                <SelectTrigger className="w-44"><SelectValue placeholder="All Courses" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Courses</SelectItem>
                  {(coursesData as any[])?.map((c: any) => (
                    <SelectItem key={c.id} value={String(c.id)}>{c.code}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={semester} onValueChange={setSemester}>
                <SelectTrigger className="w-36"><SelectValue placeholder="All Semesters" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Semesters</SelectItem>
                  {[1,2,3,4,5,6,7,8].map((s) => (
                    <SelectItem key={s} value={String(s)}>Semester {s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Semester</TableHead>
                    <TableHead>Marks</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>%</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Exam Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading
                    ? Array.from({ length: 4 }).map((_, i) => (
                        <TableRow key={i}>{Array.from({ length: 8 }).map((_, j) => (<TableCell key={j}><Skeleton className="h-4 w-16" /></TableCell>))}</TableRow>
                      ))
                    : list.length > 0
                    ? list.map((r: any) => (
                        <TableRow key={r.id}>
                          <TableCell className="font-medium">#{r.studentId}</TableCell>
                          <TableCell>{r.subject}</TableCell>
                          <TableCell>Sem {r.semester}</TableCell>
                          <TableCell>{r.marksObtained}</TableCell>
                          <TableCell>{r.totalMarks}</TableCell>
                          <TableCell>{Math.round(Number(r.marksObtained) / Number(r.totalMarks) * 100)}%</TableCell>
                          <TableCell><span className={gradeColor[r.grade] ?? ""}>{r.grade}</span></TableCell>
                          <TableCell className="text-muted-foreground text-sm">{r.examDate ?? "—"}</TableCell>
                        </TableRow>
                      ))
                    : (
                        <TableRow>
                          <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">No results found.</TableCell>
                        </TableRow>
                      )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </ProtectedLayout>
  );
}
