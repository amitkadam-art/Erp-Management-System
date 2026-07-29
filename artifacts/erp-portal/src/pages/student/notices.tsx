import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getNotices } from "@/lib/firestore";
import { StudentLayout } from "@/components/student-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

export default function StudentNotices() {
  const [notices, setNotices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const list = await getNotices("student");
        setNotices(list);
      } catch {
        toast.error("Failed to load notices");
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  return (
    <StudentLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Notices & Circulars</h1>
          <p className="text-muted-foreground">Announcements from the department and college</p>
        </div>

        <div className="space-y-3">
          {isLoading ? Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}><CardContent className="pt-4 pb-4"><Skeleton className="h-16 w-full" /></CardContent></Card>
          )) : notices.length > 0 ? notices.map((n: any) => (
            <Card key={n.id}>
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-base">{n.title}</span>
                  {n.priority === "urgent" && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">Urgent</span>}
                </div>
                <p className="text-sm text-muted-foreground whitespace-pre-line">{n.content}</p>
                <p className="text-xs text-muted-foreground mt-2">
                  Posted by {n.postedBy || "Department"} • {n.createdAt?.toDate ? n.createdAt.toDate().toLocaleDateString("en-IN") : "—"}
                </p>
              </CardContent>
            </Card>
          )) : (
            <Card><CardContent className="py-8 text-center text-muted-foreground">No notices at this time.</CardContent></Card>
          )}
        </div>
      </motion.div>
    </StudentLayout>
  );
}
