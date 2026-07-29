import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getStudents, addStudent, updateStudent, deleteStudent, getDepartments } from "@/lib/firestore";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { GraduationCap, Plus, Pencil, Trash2, Search } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { logActivity } from "@/lib/activity-logger";

const emptyForm = {
  name: "", email: "", rollNumber: "", department: "", semester: "1",
  guardianName: "", guardianPhone: "", phone: "", address: "", status: "active",
};

export default function AdminStudents() {
  const { user } = useAuth();
  const [students, setStudents] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    setIsLoading(true);
    try {
      const list = await getStudents();
      setStudents(list);
      setFiltered(list);
    } catch { toast.error("Failed to load students"); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(
      students.filter((s: any) =>
        s.name?.toLowerCase().includes(q) ||
        s.rollNumber?.toLowerCase().includes(q) ||
        s.department?.toLowerCase().includes(q)
      )
    );
  }, [search, students]);

  const handleOpen = (s?: any) => {
    if (s) { setEditId(s.id); setForm({ ...emptyForm, ...s }); }
    else { setEditId(null); setForm(emptyForm); }
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editId) {
        await updateStudent(editId, form);
        await logActivity({ action: "UPDATE_STUDENT", entityType: "student", entityId: editId, details: `Updated ${form.name}`, performedBy: user?.uid ?? "", performedByName: user?.name || user?.displayName || undefined, role: user?.role });
        toast.success("Student updated");
      } else {
        const id = await addStudent(form);
        await logActivity({ action: "ADD_STUDENT", entityType: "student", entityId: id, details: `Added ${form.name}`, performedBy: user?.uid ?? "", performedByName: user?.name || user?.displayName || undefined, role: user?.role });
        toast.success("Student added");
      }
      setOpen(false);
      load();
    } catch { toast.error("Failed to save student"); }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete student ${name}?`)) return;
    try {
      await deleteStudent(id);
      await logActivity({ action: "DELETE_STUDENT", entityType: "student", entityId: id, details: `Deleted ${name}`, performedBy: user?.uid ?? "", performedByName: user?.name || user?.displayName || undefined, role: user?.role });
      toast.success("Student deleted");
      load();
    } catch { toast.error("Failed to delete"); }
  };

  const f = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  return (
    <AdminLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Students</h1>
            <p className="text-muted-foreground">Manage all enrolled students</p>
          </div>
          <Button onClick={() => handleOpen()}>
            <Plus className="mr-2 h-4 w-4" /> Add Student
          </Button>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search by name, roll no, department..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <span className="text-sm text-muted-foreground">{filtered.length} students</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Roll No</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Semester</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? Array.from({ length: 6 }).map((_, i) => (
                    <TableRow key={i}>{Array.from({ length: 6 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>
                    ))}</TableRow>
                  )) : filtered.length > 0 ? filtered.map((s: any) => (
                    <TableRow key={s.id}>
                      <TableCell className="font-medium">{s.name}</TableCell>
                      <TableCell>{s.rollNumber || "—"}</TableCell>
                      <TableCell>{s.department || "—"}</TableCell>
                      <TableCell>Sem {s.semester || "—"}</TableCell>
                      <TableCell>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.status === "active" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300" : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300"}`}>
                          {s.status || "active"}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleOpen(s)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(s.id, s.name)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                        No students found. Click "Add Student" to get started.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editId ? "Edit Student" : "Add New Student"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="text-sm font-medium">Full Name *</label>
                  <Input required value={form.name} onChange={(e) => f("name", e.target.value)} placeholder="Alice Johnson" />
                </div>
                <div>
                  <label className="text-sm font-medium">Email *</label>
                  <Input required type="email" value={form.email} onChange={(e) => f("email", e.target.value)} placeholder="alice@edu.com" />
                </div>
                <div>
                  <label className="text-sm font-medium">Roll Number</label>
                  <Input value={form.rollNumber} onChange={(e) => f("rollNumber", e.target.value)} placeholder="CSE-2024-001" />
                </div>
                <div>
                  <label className="text-sm font-medium">Department</label>
                  <Input value={form.department} onChange={(e) => f("department", e.target.value)} placeholder="Computer Science" />
                </div>
                <div>
                  <label className="text-sm font-medium">Semester</label>
                  <Select value={form.semester} onValueChange={(v) => f("semester", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["1","2","3","4","5","6","7","8"].map(s => (
                        <SelectItem key={s} value={s}>Semester {s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Phone</label>
                  <Input value={form.phone} onChange={(e) => f("phone", e.target.value)} placeholder="+91 98765 43210" />
                </div>
                <div>
                  <label className="text-sm font-medium">Guardian Name</label>
                  <Input value={form.guardianName} onChange={(e) => f("guardianName", e.target.value)} placeholder="Parent name" />
                </div>
                <div>
                  <label className="text-sm font-medium">Guardian Phone</label>
                  <Input value={form.guardianPhone} onChange={(e) => f("guardianPhone", e.target.value)} placeholder="+91 98765 43210" />
                </div>
                <div>
                  <label className="text-sm font-medium">Status</label>
                  <Select value={form.status} onValueChange={(v) => f("status", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="graduated">Graduated</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button type="submit" className="w-full">{editId ? "Update Student" : "Add Student"}</Button>
            </form>
          </DialogContent>
        </Dialog>
      </motion.div>
    </AdminLayout>
  );
}
