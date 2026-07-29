import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getSubjects, addSubject, deleteSubject, getClasses, addClass, deleteClass, getFacultyList } from "@/lib/firestore";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function AdminSubjects() {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [faculty, setFaculty] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [subjectOpen, setSubjectOpen] = useState(false);
  const [classOpen, setClassOpen] = useState(false);
  const [subjectForm, setSubjectForm] = useState({ name: "", code: "", semester: "1", credits: "4", facultyId: "" });
  const [classForm, setClassForm] = useState({ name: "", section: "", department: "", semester: "1", strength: "60" });

  const load = async () => {
    setIsLoading(true);
    try {
      const [s, c, f] = await Promise.all([getSubjects(), getClasses(), getFacultyList()]);
      setSubjects(s); setClasses(c); setFaculty(f);
    } catch { toast.error("Failed to load"); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    const f = faculty.find((fc: any) => fc.id === subjectForm.facultyId);
    try {
      await addSubject({ ...subjectForm, facultyName: f?.name || "" });
      toast.success("Subject added"); setSubjectOpen(false); load();
    } catch { toast.error("Failed"); }
  };

  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addClass(classForm);
      toast.success("Class added"); setClassOpen(false); load();
    } catch { toast.error("Failed"); }
  };

  const sf = (k: string, v: string) => setSubjectForm((p) => ({ ...p, [k]: v }));
  const cf = (k: string, v: string) => setClassForm((p) => ({ ...p, [k]: v }));

  return (
    <AdminLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Subjects & Classes</h1>
          <p className="text-muted-foreground">Manage department subjects and class sections</p>
        </div>

        <Tabs defaultValue="subjects">
          <TabsList>
            <TabsTrigger value="subjects">Subjects ({subjects.length})</TabsTrigger>
            <TabsTrigger value="classes">Classes ({classes.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="subjects" className="mt-4 space-y-4">
            <div className="flex justify-end">
              <Button onClick={() => setSubjectOpen(true)}><Plus className="mr-2 h-4 w-4" />Add Subject</Button>
            </div>
            <Card>
              <CardContent className="pt-4">
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Subject Name</TableHead>
                        <TableHead>Code</TableHead>
                        <TableHead>Semester</TableHead>
                        <TableHead>Credits</TableHead>
                        <TableHead>Faculty</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? Array.from({ length: 4 }).map((_, i) => (
                        <TableRow key={i}>{Array.from({ length: 6 }).map((_, j) => (
                          <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>
                        ))}</TableRow>
                      )) : subjects.map((s: any) => (
                        <TableRow key={s.id}>
                          <TableCell className="font-medium">{s.name}</TableCell>
                          <TableCell>{s.code || "—"}</TableCell>
                          <TableCell>Sem {s.semester}</TableCell>
                          <TableCell>{s.credits || "—"}</TableCell>
                          <TableCell>{s.facultyName || "—"}</TableCell>
                          <TableCell>
                            <Button variant="ghost" size="icon" onClick={async () => { await deleteSubject(s.id); load(); }}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {!isLoading && subjects.length === 0 && (
                        <TableRow><TableCell colSpan={6} className="py-6 text-center text-muted-foreground">No subjects yet.</TableCell></TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="classes" className="mt-4 space-y-4">
            <div className="flex justify-end">
              <Button onClick={() => setClassOpen(true)}><Plus className="mr-2 h-4 w-4" />Add Class</Button>
            </div>
            <Card>
              <CardContent className="pt-4">
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Class Name</TableHead>
                        <TableHead>Section</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Semester</TableHead>
                        <TableHead>Strength</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? Array.from({ length: 4 }).map((_, i) => (
                        <TableRow key={i}>{Array.from({ length: 6 }).map((_, j) => (
                          <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>
                        ))}</TableRow>
                      )) : classes.map((c: any) => (
                        <TableRow key={c.id}>
                          <TableCell className="font-medium">{c.name}</TableCell>
                          <TableCell>{c.section || "—"}</TableCell>
                          <TableCell>{c.department || "—"}</TableCell>
                          <TableCell>Sem {c.semester}</TableCell>
                          <TableCell>{c.strength || "—"}</TableCell>
                          <TableCell>
                            <Button variant="ghost" size="icon" onClick={async () => { await deleteClass(c.id); load(); }}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {!isLoading && classes.length === 0 && (
                        <TableRow><TableCell colSpan={6} className="py-6 text-center text-muted-foreground">No classes yet.</TableCell></TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Subject Dialog */}
        <Dialog open={subjectOpen} onOpenChange={setSubjectOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Subject</DialogTitle></DialogHeader>
            <form onSubmit={handleAddSubject} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2"><label className="text-sm font-medium">Subject Name *</label><Input required value={subjectForm.name} onChange={(e) => sf("name", e.target.value)} placeholder="Data Structures & Algorithms" /></div>
                <div><label className="text-sm font-medium">Subject Code</label><Input value={subjectForm.code} onChange={(e) => sf("code", e.target.value)} placeholder="CS301" /></div>
                <div><label className="text-sm font-medium">Credits</label><Input type="number" value={subjectForm.credits} onChange={(e) => sf("credits", e.target.value)} /></div>
                <div><label className="text-sm font-medium">Semester</label>
                  <select className="w-full mt-1 rounded-md border bg-background px-3 py-2 text-sm" value={subjectForm.semester} onChange={(e) => sf("semester", e.target.value)}>
                    {["1","2","3","4","5","6","7","8"].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div><label className="text-sm font-medium">Assign Faculty</label>
                  <select className="w-full mt-1 rounded-md border bg-background px-3 py-2 text-sm" value={subjectForm.facultyId} onChange={(e) => sf("facultyId", e.target.value)}>
                    <option value="">None</option>
                    {faculty.map((f: any) => <option key={f.id} value={f.id}>{f.name}</option>)}
                  </select>
                </div>
              </div>
              <Button type="submit" className="w-full">Add Subject</Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Class Dialog */}
        <Dialog open={classOpen} onOpenChange={setClassOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Class</DialogTitle></DialogHeader>
            <form onSubmit={handleAddClass} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2"><label className="text-sm font-medium">Class Name *</label><Input required value={classForm.name} onChange={(e) => cf("name", e.target.value)} placeholder="CSE-A 2024" /></div>
                <div><label className="text-sm font-medium">Section</label><Input value={classForm.section} onChange={(e) => cf("section", e.target.value)} placeholder="A" /></div>
                <div><label className="text-sm font-medium">Department</label><Input value={classForm.department} onChange={(e) => cf("department", e.target.value)} placeholder="Computer Science" /></div>
                <div><label className="text-sm font-medium">Semester</label>
                  <select className="w-full mt-1 rounded-md border bg-background px-3 py-2 text-sm" value={classForm.semester} onChange={(e) => cf("semester", e.target.value)}>
                    {["1","2","3","4","5","6","7","8"].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div><label className="text-sm font-medium">Strength</label><Input type="number" value={classForm.strength} onChange={(e) => cf("strength", e.target.value)} /></div>
              </div>
              <Button type="submit" className="w-full">Add Class</Button>
            </form>
          </DialogContent>
        </Dialog>
      </motion.div>
    </AdminLayout>
  );
}
