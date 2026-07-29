import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getLeaveRequests, updateLeaveStatus } from "@/lib/firestore";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, CheckCircle2, XCircle, Clock } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { logActivity } from "@/lib/activity-logger";

const statusBadge: Record<string, string> = {
  pending:  "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  approved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
  rejected: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
};

export default function AdminLeave() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const load = async () => {
    setIsLoading(true);
    try { const list = await getLeaveRequests(); setRequests(list); }
    catch { toast.error("Failed to load leave requests"); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleAction = async (id: string, status: "approved" | "rejected", userName: string) => {
    try {
      await updateLeaveStatus(id, status);
      await logActivity({
        action: status === "approved" ? "APPROVE_LEAVE" : "REJECT_LEAVE",
        entityType: "leaveRequest", entityId: id,
        details: `${status} leave request for ${userName}`,
        performedBy: user?.uid ?? "", performedByName: user?.name || user?.displayName || undefined, role: user?.role,
      });
      toast.success(`Leave request ${status}`);
      load();
    } catch { toast.error("Failed to update status"); }
  };

  const filtered = filter === "all" ? requests : requests.filter((r: any) => r.status === filter);

  const counts = {
    all: requests.length,
    pending: requests.filter((r: any) => r.status === "pending").length,
    approved: requests.filter((r: any) => r.status === "approved").length,
    rejected: requests.filter((r: any) => r.status === "rejected").length,
  };

  return (
    <AdminLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Leave Requests</h1>
          <p className="text-muted-foreground">Review and approve/reject student & staff leave applications</p>
        </div>

        {/* Summary */}
        <div className="grid gap-4 sm:grid-cols-4">
          {[
            { label: "Total", count: counts.all, color: "text-slate-600", icon: Calendar },
            { label: "Pending", count: counts.pending, color: "text-amber-600", icon: Clock },
            { label: "Approved", count: counts.approved, color: "text-emerald-600", icon: CheckCircle2 },
            { label: "Rejected", count: counts.rejected, color: "text-red-600", icon: XCircle },
          ].map((s) => (
            <Card key={s.label} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFilter(s.label.toLowerCase())}>
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center gap-3">
                  <s.icon className={`h-8 w-8 ${s.color}`} />
                  <div>
                    <p className="text-2xl font-bold">{s.count}</p>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Leave Applications {filter !== "all" && `— ${filter.charAt(0).toUpperCase() + filter.slice(1)}`}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Applicant</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Dates</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>{Array.from({ length: 6 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>
                    ))}</TableRow>
                  )) : filtered.length > 0 ? filtered.map((r: any) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.userName || r.userId || "Unknown"}</TableCell>
                      <TableCell className="capitalize">{r.leaveType || "casual"}</TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <p>{r.startDate}</p>
                          <p className="text-muted-foreground">to {r.endDate}</p>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">{r.reason || "—"}</TableCell>
                      <TableCell>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${statusBadge[r.status] || ""}`}>
                          {r.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        {r.status === "pending" ? (
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="outline" className="text-emerald-600 border-emerald-300 hover:bg-emerald-50"
                              onClick={() => handleAction(r.id, "approved", r.userName || "")}>
                              <CheckCircle2 className="h-3 w-3 mr-1" /> Approve
                            </Button>
                            <Button size="sm" variant="outline" className="text-red-600 border-red-300 hover:bg-red-50"
                              onClick={() => handleAction(r.id, "rejected", r.userName || "")}>
                              <XCircle className="h-3 w-3 mr-1" /> Reject
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">
                            {r.reviewedAt ? "Reviewed" : "—"}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                        No leave requests found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </AdminLayout>
  );
}
