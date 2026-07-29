import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getMarks, addMarks, getStudents } from "@/lib/firestore";
import { FacultyLayout } from "@/components/faculty-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Plus } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";

const emptyForm = { studentId: "", subject: "", examType: "Internal", marks: "", maxMarks: "100" };

export default function FacultyMarks() {
  const { user } = useAuth();
  const [marks, setMarks] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    setIsLoading(true);
    try {
      const [m, s] = await Promise.all([getMarks(), getStudents()]);
      setMarks(m); setStudents(s);
    } catch { toast.error("Failed to load"); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const student = students.find((s: any) => s.id === form.studentId);
    try {
      await addMarks({ ...form, studentName: student?.name || "", uploadedBy: user?.uid, uploadedByName: user?.name || user?.displayName });
      toast.success("Marks uploaded"); setOpen(false); setForm(emptyForm); load();
    } catch { toast.error("Failed"); }
  };

  const f = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  return (
    <FacultyLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Upload Marks</h1>
            <p className="text-muted-foreground">Enter student marks for internal assessments</p>
          </div>
          <Button onClick={() => { setForm(emptyForm); setOpen(true); }}><Plus className="mr-2 h-4 w-4" />Add Marks</Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2"><FileText className="h-4 w-4" />All Marks Records</CardTitle>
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
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>{Array.from({ length: 5 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>
                    ))}</TableRow>
                  )) : marks.map((m: any) => {
                    const pct = Math.round((Number(m.marks) / Number(m.maxMarks || 100)) * 100);
                    const grade = pct >= 90 ? "O" : pct >= 80 ? "A+" : pct >= 70 ? "A" : pct >= 60 ? "B+" : pct >= 50 ? "B" : "F";
                    return (
                      <TableRow key={m.id}>
                        <TableCell className="font-medium">{m.studentName || "—"}</TableCell>
                        <TableCell>{m.subject || "—"}</TableCell>
                        <TableCell>{m.examType || "Internal"}</TableCell>
                        <TableCell>{m.marks}/{m.maxMarks || 100}</TableCell>
                        <TableCell className={`font-bold ${pct >= 70 ? "text-emerald-600" : pct >= 50 ? "text-amber-600" : "text-red-600"}`}>{grade}</TableCell>
                      </TableRow>
                    );
                  })}
                  {!isLoading && marks.length === 0 && (
                    <TableRow><TableCell colSpan={5} className="py-8 text-center text-muted-foreground">No marks uploaded yet.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Upload Student Marks</DialogTitle></DialogHeader>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="text-sm font-medium">Student *</label>
                <select className="w-full mt-1 rounded-md border bg-background px-3 py-2 text-sm" required value={form.studentId} onChange={(e) => f("studentId", e.target.value)}>
                  <option value="">Select student...</option>
                  {students.map((s: any) => <option key={s.id} value={s.id}>{s.name} ({s.rollNumber || "N/A"})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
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
                  <Input required type="number" min="0" max="100" value={form.marks} onChange={(e) => f("marks", e.target.value)} />
                </div>
              </div>
              <Button type="submit" className="w-full">Save Marks</Button>
            </form>
          </DialogContent>
        </Dialog>
      </motion.div>
    </FacultyLayout>
  );
}
