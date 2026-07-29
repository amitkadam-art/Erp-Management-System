import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getNotices, addNotice } from "@/lib/firestore";
import { FacultyLayout } from "@/components/faculty-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Megaphone, Plus } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";

export default function FacultyNotices() {
  const { user } = useAuth();
  const [notices, setNotices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", content: "", targetRole: "student" });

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
      await addNotice({ ...form, priority: "normal", postedBy: user?.name || user?.displayName || "Faculty", postedById: user?.uid });
      toast.success("Notice posted"); setShowForm(false); setForm({ title: "", content: "", targetRole: "student" }); load();
    } catch { toast.error("Failed"); }
  };

  return (
    <FacultyLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Notices</h1>
            <p className="text-muted-foreground">Post and view department announcements</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)}><Plus className="mr-2 h-4 w-4" />{showForm ? "Cancel" : "Post Notice"}</Button>
        </div>

        {showForm && (
          <Card className="border-dashed border-amber-500/50">
            <CardHeader><CardTitle className="text-base">New Notice</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="text-sm font-medium">Title *</label>
                  <Input required value={form.title} onChange={(e) => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Class postponed..." />
                </div>
                <div>
                  <label className="text-sm font-medium">Content *</label>
                  <textarea required value={form.content} onChange={(e) => setForm(p => ({ ...p, content: e.target.value }))}
                    placeholder="Notice details..."
                    className="w-full mt-1 rounded-md border bg-background px-3 py-2 text-sm min-h-20 resize-y focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div>
                  <label className="text-sm font-medium">For</label>
                  <select className="w-full mt-1 rounded-md border bg-background px-3 py-2 text-sm" value={form.targetRole} onChange={(e) => setForm(p => ({ ...p, targetRole: e.target.value }))}>
                    <option value="student">Students</option>
                    <option value="all">Everyone</option>
                  </select>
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
            <Card key={n.id}>
              <CardContent className="pt-4 pb-4">
                <p className="font-semibold">{n.title}</p>
                <p className="text-sm mt-1 text-muted-foreground whitespace-pre-line">{n.content}</p>
                <p className="text-xs text-muted-foreground mt-2">
                  By {n.postedBy || "Admin"} • For: {n.targetRole} • {n.createdAt?.toDate ? n.createdAt.toDate().toLocaleDateString("en-IN") : "—"}
                </p>
              </CardContent>
            </Card>
          )) : (
            <Card><CardContent className="py-8 text-center text-muted-foreground">No notices yet.</CardContent></Card>
          )}
        </div>
      </motion.div>
    </FacultyLayout>
  );
}
