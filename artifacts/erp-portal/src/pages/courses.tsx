import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getCourses, addCourse, deleteCourse, getDepartments } from "@/lib/firestore";
import { useAuth } from "@/lib/auth-context";
import { ProtectedLayout } from "@/components/protected-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function Courses() {
  const { isAdmin } = useAuth();
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", code: "", departmentId: "", duration: "4", description: "" });

  const loadData = async () => {
    setIsLoading(true);
    try {
      const list = await getCourses();
      setCourses(list);
    } catch {
      setCourses([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addCourse(form);
      toast.success("Course added");
      setOpen(false);
      setForm({ name: "", code: "", departmentId: "", duration: "4", description: "" });
      loadData();
    } catch {
      toast.error("Failed to add course");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure?")) return;
    try {
      await deleteCourse(id);
      toast.success("Course deleted");
      loadData();
    } catch {
      toast.error("Failed to delete course");
    }
  };

  return (
    <ProtectedLayout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Courses</h1>
            <p className="text-muted-foreground">
              {isAdmin ? "Manage academic curriculum and courses" : "View academic curriculum and courses"}
            </p>
          </div>
          {isAdmin && (
            <Button onClick={() => setOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Course
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-40" />
            ))}
          </div>
        ) : courses.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <Card key={course.id} className="h-full">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-primary/10 p-2">
                        <BookOpen className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{course.name}</CardTitle>
                        <p className="text-xs text-muted-foreground">{course.code}</p>
                      </div>
                    </div>
                    {isAdmin && (
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(course.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{course.description || "No description available"}</p>
                  <p className="mt-2 text-xs font-medium text-primary">Duration: {course.duration || "4"} Semesters</p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              No courses available.
            </CardContent>
          </Card>
        )}

        {isAdmin && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Course</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4 py-2">
                <div>
                  <label className="text-sm font-medium">Course Name</label>
                  <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Data Structures & Algorithms" />
                </div>
                <div>
                  <label className="text-sm font-medium">Course Code</label>
                  <Input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="CS201" />
                </div>
                <div>
                  <label className="text-sm font-medium">Duration (Semesters)</label>
                  <Input required type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="4" />
                </div>
                <div>
                  <label className="text-sm font-medium">Description</label>
                  <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Core course covering fundamental data structures..." />
                </div>
                <Button type="submit" className="w-full">Create Course</Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </motion.div>
    </ProtectedLayout>
  );
}
