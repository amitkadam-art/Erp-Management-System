import { useState } from "react";
import { motion } from "framer-motion";
import { useListCourses, useListDepartments, useCreateCourse, useDeleteCourse, getListCoursesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ProtectedLayout } from "@/components/protected-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Plus, Trash2, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Courses() {
  const [open, setOpen] = useState(false);
  const [deptFilter, setDeptFilter] = useState("all");
  const [form, setForm] = useState({ name: "", code: "", departmentId: "", duration: "4", description: "" });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: coursesData, isLoading } = useListCourses({ departmentId: deptFilter !== "all" ? Number(deptFilter) : undefined });
  const { data: deptsData } = useListDepartments();
  const createCourse = useCreateCourse();
  const deleteCourse = useDeleteCourse();

  const courses = (coursesData as any[]) ?? [];
  const depts = (deptsData as any[]) ?? [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createCourse.mutateAsync({ data: { ...form, departmentId: Number(form.departmentId), duration: Number(form.duration) } });
      await queryClient.invalidateQueries({ queryKey: getListCoursesQueryKey({}) });
      toast({ title: "Course created", description: `${form.name} added successfully.` });
      setOpen(false);
      setForm({ name: "", code: "", departmentId: "", duration: "4", description: "" });
    } catch {
      toast({ title: "Error", description: "Failed to create course.", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this course?")) return;
    await deleteCourse.mutateAsync({ id });
    await queryClient.invalidateQueries({ queryKey: getListCoursesQueryKey({}) });
    toast({ title: "Deleted", description: "Course removed." });
  };

  return (
    <ProtectedLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Courses</h1>
            <p className="text-muted-foreground">Manage academic courses and programmes</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" />Add Course</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>New Course</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                <div className="space-y-1">
                  <Label>Course Name</Label>
                  <Input required placeholder="B.Tech Computer Science" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Code</Label>
                    <Input required placeholder="BTCS" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label>Duration (years)</Label>
                    <Input type="number" min={1} max={6} required value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label>Department</Label>
                  <Select required value={form.departmentId} onValueChange={(v) => setForm({ ...form, departmentId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                    <SelectContent>
                      {depts.map((d: any) => <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Description</Label>
                  <Input placeholder="Brief description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={createCourse.isPending}>Create</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filter */}
        <Select value={deptFilter} onValueChange={setDeptFilter}>
          <SelectTrigger className="w-56"><SelectValue placeholder="All Departments" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {depts.map((d: any) => <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>)}
          </SelectContent>
        </Select>

        {/* Cards */}
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}><CardContent className="pt-6"><Skeleton className="h-24 w-full" /></CardContent></Card>
            ))}
          </div>
        ) : courses.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c: any) => (
              <motion.div key={c.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                <Card className="group hover:shadow-md transition-shadow">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="rounded-lg bg-primary/10 p-2">
                        <BookOpen className="h-5 w-5 text-primary" />
                      </div>
                      <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 text-destructive" onClick={() => handleDelete(c.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    <CardTitle className="text-base mt-2">{c.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5 font-mono text-xs bg-muted rounded px-2 py-0.5 w-fit">{c.code}</div>
                    <div className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{c.duration} year{c.duration > 1 ? "s" : ""}</div>
                    {c.description && <p className="text-xs line-clamp-2">{c.description}</p>}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <Card><CardContent className="py-12 text-center text-muted-foreground">No courses found. Add one to get started.</CardContent></Card>
        )}
      </motion.div>
    </ProtectedLayout>
  );
}
