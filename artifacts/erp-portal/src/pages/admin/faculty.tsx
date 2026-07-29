import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getFacultyList, addFacultyRecord, updateFacultyRecord, deleteFacultyRecord } from "@/lib/firestore";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { logActivity } from "@/lib/activity-logger";

const emptyForm = {
  name: "", email: "", phone: "", department: "", designation: "",
  qualification: "", subjectsTaught: "", status: "active",
};

export default function AdminFaculty() {
  const { user } = useAuth();
  const [faculty, setFaculty] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    setIsLoading(true);
    try { const list = await getFacultyList(); setFaculty(list); setFiltered(list); }
    catch { toast.error("Failed to load faculty"); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(faculty.filter((f: any) =>
      f.name?.toLowerCase().includes(q) ||
      f.department?.toLowerCase().includes(q) ||
      f.designation?.toLowerCase().includes(q)
    ));
  }, [search, faculty]);

  const handleOpen = (f?: any) => {
    if (f) { setEditId(f.id); setForm({ ...emptyForm, ...f }); }
    else { setEditId(null); setForm(emptyForm); }
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editId) {
        await updateFacultyRecord(editId, form);
        await logActivity({ action: "UPDATE_FACULTY", entityType: "faculty", entityId: editId, details: `Updated ${form.name}`, performedBy: user?.uid ?? "", performedByName: user?.name || user?.displayName || undefined, role: user?.role });
        toast.success("Faculty updated");
      } else {
        const id = await addFacultyRecord(form);
        await logActivity({ action: "ADD_FACULTY", entityType: "faculty", entityId: id, details: `Added ${form.name}`, performedBy: user?.uid ?? "", performedByName: user?.name || user?.displayName || undefined, role: user?.role });
        toast.success("Faculty added");
      }
      setOpen(false);
      load();
    } catch { toast.error("Failed to save"); }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete faculty member ${name}?`)) return;
    try {
      await deleteFacultyRecord(id);
      await logActivity({ action: "DELETE_FACULTY", entityType: "faculty", entityId: id, details: `Deleted ${name}`, performedBy: user?.uid ?? "", performedByName: user?.name || user?.displayName || undefined, role: user?.role });
      toast.success("Faculty deleted");
      load();
    } catch { toast.error("Failed to delete"); }
  };

  const fld = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  return (
    <AdminLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Faculty</h1>
            <p className="text-muted-foreground">Manage department teaching staff</p>
          </div>
          <Button onClick={() => handleOpen()}><Plus className="mr-2 h-4 w-4" />Add Faculty</Button>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search faculty..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <span className="text-sm text-muted-foreground">{filtered.length} faculty</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Designation</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>{Array.from({ length: 6 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>
                    ))}</TableRow>
                  )) : filtered.length > 0 ? filtered.map((f: any) => (
                    <TableRow key={f.id}>
                      <TableCell className="font-medium">{f.name}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{f.email}</TableCell>
                      <TableCell>{f.department || "—"}</TableCell>
                      <TableCell>{f.designation || "—"}</TableCell>
                      <TableCell>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${f.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                          {f.status || "active"}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleOpen(f)}><Pencil className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(f.id, f.name)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                        No faculty found. Click "Add Faculty" to get started.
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
            <DialogHeader><DialogTitle>{editId ? "Edit Faculty" : "Add Faculty Member"}</DialogTitle></DialogHeader>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="text-sm font-medium">Full Name *</label>
                  <Input required value={form.name} onChange={(e) => fld("name", e.target.value)} placeholder="Prof. Jane Smith" />
                </div>
                <div>
                  <label className="text-sm font-medium">Email *</label>
                  <Input required type="email" value={form.email} onChange={(e) => fld("email", e.target.value)} placeholder="jane@college.edu" />
                </div>
                <div>
                  <label className="text-sm font-medium">Phone</label>
                  <Input value={form.phone} onChange={(e) => fld("phone", e.target.value)} placeholder="+91 98765 43210" />
                </div>
                <div>
                  <label className="text-sm font-medium">Department</label>
                  <Input value={form.department} onChange={(e) => fld("department", e.target.value)} placeholder="Computer Science" />
                </div>
                <div>
                  <label className="text-sm font-medium">Designation</label>
                  <Input value={form.designation} onChange={(e) => fld("designation", e.target.value)} placeholder="Associate Professor" />
                </div>
                <div>
                  <label className="text-sm font-medium">Qualification</label>
                  <Input value={form.qualification} onChange={(e) => fld("qualification", e.target.value)} placeholder="M.Tech, PhD" />
                </div>
                <div>
                  <label className="text-sm font-medium">Status</label>
                  <Select value={form.status} onValueChange={(v) => fld("status", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="on-leave">On Leave</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium">Subjects Taught</label>
                  <Input value={form.subjectsTaught} onChange={(e) => fld("subjectsTaught", e.target.value)} placeholder="Data Structures, Algorithms, DBMS" />
                </div>
              </div>
              <Button type="submit" className="w-full">{editId ? "Update Faculty" : "Add Faculty"}</Button>
            </form>
          </DialogContent>
        </Dialog>
      </motion.div>
    </AdminLayout>
  );
}
