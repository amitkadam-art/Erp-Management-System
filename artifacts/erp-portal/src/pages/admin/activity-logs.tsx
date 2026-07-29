import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getActivityLogs } from "@/lib/firestore";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity, Search } from "lucide-react";
import { toast } from "sonner";

const actionColors: Record<string, string> = {
  ADD_STUDENT: "bg-blue-100 text-blue-700",
  UPDATE_STUDENT: "bg-amber-100 text-amber-700",
  DELETE_STUDENT: "bg-red-100 text-red-700",
  ADD_FACULTY: "bg-blue-100 text-blue-700",
  UPDATE_FACULTY: "bg-amber-100 text-amber-700",
  DELETE_FACULTY: "bg-red-100 text-red-700",
  APPROVE_LEAVE: "bg-emerald-100 text-emerald-700",
  REJECT_LEAVE: "bg-red-100 text-red-700",
  APPROVE_BONAFIDE: "bg-emerald-100 text-emerald-700",
  REJECT_BONAFIDE: "bg-red-100 text-red-700",
};

export default function AdminActivityLogs() {
  const [logs, setLogs] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try { const list = await getActivityLogs(200); setLogs(list); setFiltered(list); }
      catch { toast.error("Failed to load logs"); }
      finally { setIsLoading(false); }
    })();
  }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(logs.filter((l: any) =>
      l.action?.toLowerCase().includes(q) ||
      l.entityType?.toLowerCase().includes(q) ||
      l.details?.toLowerCase().includes(q) ||
      l.performedByName?.toLowerCase().includes(q)
    ));
  }, [search, logs]);

  return (
    <AdminLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Activity Logs</h1>
          <p className="text-muted-foreground">Audit trail of all admin actions performed in the system</p>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search by action, entity, or user..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <span className="text-sm text-muted-foreground">{filtered.length} records</span>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
              </div>
            ) : filtered.length > 0 ? (
              <div className="space-y-2">
                {filtered.map((log: any) => (
                  <div key={log.id} className="flex items-start gap-3 rounded-lg border p-3 hover:bg-muted/40 transition-colors">
                    <div className="mt-0.5">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${actionColors[log.action] || "bg-slate-100 text-slate-700"}`}>
                        {log.action?.replace(/_/g, " ")}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{log.details || "No details"}</p>
                      <p className="text-xs text-muted-foreground">
                        By {log.performedByName || log.performedBy || "Unknown"} • {log.role || "admin"}
                        {" • "}
                        {log.timestamp?.toDate
                          ? log.timestamp.toDate().toLocaleString("en-IN")
                          : "—"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center">
                <Activity className="mx-auto h-12 w-12 text-muted-foreground/30 mb-3" />
                <p className="text-muted-foreground">No activity logs yet.</p>
                <p className="text-sm text-muted-foreground">Actions like adding students, approving leaves, etc. will appear here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </AdminLayout>
  );
}
