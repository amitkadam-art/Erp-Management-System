import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getNotices, addNotice, deleteNotice } from "@/lib/firestore";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Megaphone, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";

const emptyForm = { title: "", content: "", targetRole: "all", priority: "normal" };

export default function AdminNotices() {
  const { user } = useAuth();
  const [notices, setNotices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    setIsLoading(true);
    try { const list = await getNotices(); setNotices(list); }
    catch { toast.error("Failed to load notices"); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addNotice({ ...form, postedBy: user?.name || user?.displayName || "Admin", postedById: user?.uid });
      toast.success("Notice posted"); setShowForm(false); setForm(emptyForm); load();
    } catch { toast.error("Failed to post notice"); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this notice?")) return;
    try { await deleteNotice(id); toast.success("Deleted"); load(); }
    catch { toast.error("Failed"); }
  };

  const f = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const priorityColor: Record<string, string> = {
    urgent: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300",
    important: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300",
    normal: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300",
  };

  const roleColor: Record<string, string> = {
    all: "bg-slate-100 text-slate-700", student: "bg-emerald-100 text-emerald-700",
    faculty: "bg-amber-100 text-amber-700", admin: "bg-violet-100 text-violet-700",
  };

  return (
    <AdminLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Notices & Circulars</h1>
            <p className="text-muted-foreground">Post announcements for students, faculty, or all</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="mr-2 h-4 w-4" />{showForm ? "Cancel" : "Post Notice"}
          </Button>
        </div>

        {showForm && (
          <Card className="border-dashed border-primary/50">
            <CardHeader><CardTitle className="text-base">New Notice</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Title *</label>
                  <Input required value={form.title} onChange={(e) => f("title", e.target.value)} placeholder="Important Announcement" />
                </div>
                <div>
                  <label className="text-sm font-medium">Content *</label>
                  <textarea required value={form.content} onChange={(e) => f("content", e.target.value)}
                    placeholder="Notice content here..."
                    className="w-full mt-1 rounded-md border bg-background px-3 py-2 text-sm min-h-24 resize-y focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium">Target Audience</label>
                    <Select value={form.targetRole} onValueChange={(v) => f("targetRole", v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Everyone</SelectItem>
                        <SelectItem value="student">Students Only</SelectItem>
                        <SelectItem value="faculty">Faculty Only</SelectItem>
                        <SelectItem value="admin">Admin Only</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Priority</label>
                    <Select value={form.priority} onValueChange={(v) => f("priority", v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="important">Important</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button type="submit" className="w-full">Post Notice</Button>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="space-y-3">
          {isLoading ? Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}><CardContent className="pt-4 pb-4"><Skeleton className="h-16 w-full" /></CardContent></Card>
          )) : notices.length > 0 ? notices.map((n: any) => (
            <Card key={n.id} className={`border ${priorityColor[n.priority] || priorityColor.normal}`}>
              <CardContent className="pt-4 pb-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-semibold text-base">{n.title}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${priorityColor[n.priority] || ""}`}>
                        {n.priority}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${roleColor[n.targetRole] || ""}`}>
                        For: {n.targetRole}
                      </span>
                    </div>
                    <p className="text-sm whitespace-pre-line">{n.content}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Posted by {n.postedBy || "Admin"} • {n.createdAt?.toDate ? n.createdAt.toDate().toLocaleDateString("en-IN") : "—"}
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(n.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )) : (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No notices posted yet. Click "Post Notice" to get started.
              </CardContent>
            </Card>
          )}
        </div>
      </motion.div>
    </AdminLayout>
  );
}
