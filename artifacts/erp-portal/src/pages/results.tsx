import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getMarks, addMarks, getStudents, getCourses } from "@/lib/firestore";
import { useAuth } from "@/lib/auth-context";
import { ProtectedLayout } from "@/components/protected-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Plus } from "lucide-react";
import { toast } from "sonner";

export default function Results() {
  const { user, isAdmin, isFaculty, isStudent } = useAuth();
  const [marksList, setMarksList] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    studentId: "",
    studentName: "",
    courseName: "",
    marks: "",
    totalMarks: "100",
    grade: "A",
    exam: "Final Exam",
  });

  const loadData = async () => {
    setIsLoading(true);
    try {
      if (isStudent) {
        // Filter marks for logged in student
        const m = await getMarks();
        const filtered = m.filter(
          (item: any) =>
            item.studentId === user?.uid ||
            item.studentName?.toLowerCase() === (user?.name || user?.displayName || "").toLowerCase()
        );
        setMarksList(filtered);
      } else {
        const [m, s, c] = await Promise.all([getMarks(), getStudents(), getCourses()]);
        setMarksList(m);
        setStudents(s);
        setCourses(c);
      }
    } catch {
      setMarksList([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.uid, isStudent]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addMarks({
        ...form,
        marks: Number(form.marks),
        totalMarks: Number(form.totalMarks),
      });
      toast.success("Marks added");
      setOpen(false);
      loadData();
    } catch {
      toast.error("Failed to add marks");
    }
  };

  return (
    <ProtectedLayout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">
              {isStudent ? "My Academic Results" : "Academic Results"}
            </h1>
            <p className="text-muted-foreground">
              {isStudent
                ? "View your exam grades and academic performance"
                : "View and record student exam grades"}
            </p>
          </div>
          {/* Add Marks button - Only for Admin & Faculty */}
          {!isStudent && (isAdmin || isFaculty) && (
            <Button onClick={() => setOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Marks
            </Button>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              {isStudent ? "Grade Report" : "Grade Book"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    {!isStudent && <TableHead>Student</TableHead>}
                    <TableHead>Course</TableHead>
                    <TableHead>Exam</TableHead>
                    <TableHead>Marks Obtained</TableHead>
                    <TableHead>Grade</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: isStudent ? 4 : 5 }).map((_, j) => (
                          <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : marksList.length > 0 ? (
                    marksList.map((m) => (
                      <TableRow key={m.id}>
                        {!isStudent && (
                          <TableCell className="font-medium">{m.studentName || `Student #${m.studentId}`}</TableCell>
                        )}
                        <TableCell>{m.courseName}</TableCell>
                        <TableCell>{m.exam}</TableCell>
                        <TableCell>{m.marks} / {m.totalMarks}</TableCell>
                        <TableCell>
                          <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                            {m.grade}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={isStudent ? 4 : 5} className="py-8 text-center text-muted-foreground">
                        No result records found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Add Marks Dialog - Only for Admin & Faculty */}
        {!isStudent && (isAdmin || isFaculty) && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Exam Marks</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Select Student</label>
                  <Select
                    value={form.studentId}
                    onValueChange={(val) => {
                      const sel = students.find((s) => s.id === val);
                      setForm({ ...form, studentId: val, studentName: sel?.name || "" });
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose student" />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.name} ({s.rollNumber})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Course</label>
                  <Select
                    value={form.courseName}
                    onValueChange={(val) => setForm({ ...form, courseName: val })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose course" />
                    </SelectTrigger>
                    <SelectContent>
                      {courses.map((c) => (
                        <SelectItem key={c.id} value={c.name}>
                          {c.name} ({c.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Exam Name</label>
                  <Input
                    required
                    value={form.exam}
                    onChange={(e) => setForm({ ...form, exam: e.target.value })}
                    placeholder="e.g. Mid-term Exam"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium">Marks Obtained</label>
                    <Input
                      type="number"
                      required
                      value={form.marks}
                      onChange={(e) => setForm({ ...form, marks: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Total Marks</label>
                    <Input
                      type="number"
                      required
                      value={form.totalMarks}
                      onChange={(e) => setForm({ ...form, totalMarks: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Grade</label>
                  <Select
                    value={form.grade}
                    onValueChange={(val) => setForm({ ...form, grade: val })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Grade" />
                    </SelectTrigger>
                    <SelectContent>
                      {["A+", "A", "B+", "B", "C", "D", "F"].map((g) => (
                        <SelectItem key={g} value={g}>
                          {g}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full">
                  Save Marks
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </motion.div>
    </ProtectedLayout>
  );
}
