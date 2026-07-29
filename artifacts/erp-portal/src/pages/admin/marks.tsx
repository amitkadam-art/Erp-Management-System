import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getMarks, addMarks, deleteMarks, getStudents } from "@/lib/firestore";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Plus, Trash2, Search } from "lucide-react";
import { toast } from "sonner";

const emptyForm = { studentId: "", studentName: "", subject: "", subjectCode: "", marks: "", maxMarks: "100", examType: "Internal", semester: "1" };

export default function AdminMarks() {
  const [marks, setMarks] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    setIsLoading(true);
    try {
      const [m, s] = await Promise.all([getMarks(), getStudents()]);
      setMarks(m); setFiltered(m); setStudents(s);
    } catch { toast.error("Failed to load marks"); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(marks.filter((m: any) =>
      m.studentName?.toLowerCase().includes(q) ||
      m.subject?.toLowerCase().includes(q)
    ));
  }, [search, marks]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const student = students.find((s: any) => s.id === form.studentId);
      await addMarks({ ...form, studentName: student?.name || form.studentName });
      toast.success("Marks added");
      setOpen(false);
      load();
    } catch { toast.error("Failed to save marks"); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this record?")) return;
    try { await deleteMarks(id); toast.success("Deleted"); load(); }
    catch { toast.error("Failed"); }
  };

  const f = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const avgMarks = marks.length > 0
    ? Math.round(marks.reduce((s, m: any) => s + Number(m.marks || 0), 0) / marks.length)
    : 0;

  return (
    <AdminLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Marks & Results</h1>
            <p className="text-muted-foreground">View all student marks and academic performance</p>
          </div>
          <Button onClick={() => { setForm(emptyForm); setOpen(true); }}><Plus className="mr-2 h-4 w-4" />Add Marks</Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total Records", value: marks.length, color: "text-blue-600" },
            { label: "Department Average", value: `${avgMarks}/100`, color: "text-violet-600" },
            { label: "Students Evaluated", value: new Set(marks.map((m: any) => m.studentId)).size, color: "text-emerald-600" },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="pt-5 pb-5">
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search by student or subject..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Exam Type</TableHead>
                    <TableHead>Marks</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>{Array.from({ length: 6 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>
                    ))}</TableRow>
                  )) : filtered.map((m: any) => {
                    const pct = Math.round((Number(m.marks) / Number(m.maxMarks || 100)) * 100);
                    const grade = pct >= 90 ? "O" : pct >= 80 ? "A+" : pct >= 70 ? "A" : pct >= 60 ? "B+" : pct >= 50 ? "B" : "F";
                    const gradeColor = pct >= 70 ? "text-emerald-600" : pct >= 50 ? "text-amber-600" : "text-red-600";
                    return (
                      <TableRow key={m.id}>
                        <TableCell className="font-medium">{m.studentName || "—"}</TableCell>
                        <TableCell>{m.subject || "—"}</TableCell>
                        <TableCell>{m.examType || "Internal"}</TableCell>
                        <TableCell>{m.marks}/{m.maxMarks || 100}</TableCell>
                        <TableCell className={`font-bold ${gradeColor}`}>{grade}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(m.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {!isLoading && filtered.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">No marks records found.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Add Student Marks</DialogTitle></DialogHeader>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="text-sm font-medium">Student *</label>
                <select className="w-full mt-1 rounded-md border bg-background px-3 py-2 text-sm" value={form.studentId} onChange={(e) => f("studentId", e.target.value)} required>
                  <option value="">Select student...</option>
                  {students.map((s: any) => <option key={s.id} value={s.id}>{s.name} ({s.rollNumber || "N/A"})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium">Subject *</label>
                  <Input required value={form.subject} onChange={(e) => f("subject", e.target.value)} placeholder="Data Structures" />
                </div>
                <div>
                  <label className="text-sm font-medium">Exam Type</label>
                  <select className="w-full mt-1 rounded-md border bg-background px-3 py-2 text-sm" value={form.examType} onChange={(e) => f("examType", e.target.value)}>
                    <option>Internal</option><option>Mid-Term</option><option>End-Term</option><option>Practical</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Marks *</label>
                  <Input required type="number" value={form.marks} onChange={(e) => f("marks", e.target.value)} placeholder="85" />
                </div>
                <div>
                  <label className="text-sm font-medium">Max Marks</label>
                  <Input type="number" value={form.maxMarks} onChange={(e) => f("maxMarks", e.target.value)} placeholder="100" />
                </div>
              </div>
              <Button type="submit" className="w-full">Add Marks</Button>
            </form>
          </DialogContent>
        </Dialog>
      </motion.div>
    </AdminLayout>
  );
}
