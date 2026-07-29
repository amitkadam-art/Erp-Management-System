import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getLeaveRequests, updateLeaveStatus } from "@/lib/firestore";
import { FacultyLayout } from "@/components/faculty-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";

const statusBadge: Record<string, string> = {
  pending:  "bg-amber-100 text-amber-700",
  approved: "bg-emerald-100 text-emerald-700",
  rejected: "bg-red-100 text-red-700",
};

export default function FacultyLeave() {
  const [requests, setRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    setIsLoading(true);
    try { const list = await getLeaveRequests(); setRequests(list); }
    catch { toast.error("Failed to load"); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleAction = async (id: string, status: "approved" | "rejected") => {
    try {
      await updateLeaveStatus(id, status);
      toast.success(`Leave ${status}`);
      load();
    } catch { toast.error("Failed"); }
  };

  return (
    <FacultyLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Leave Requests</h1>
          <p className="text-muted-foreground">Review and approve student leave applications</p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total", value: requests.length, color: "text-slate-600" },
            { label: "Pending", value: requests.filter((r: any) => r.status === "pending").length, color: "text-amber-600" },
            { label: "Approved", value: requests.filter((r: any) => r.status === "approved").length, color: "text-emerald-600" },
          ].map((s) => (
            <Card key={s.label}><CardContent className="pt-4 pb-4">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </CardContent></Card>
          ))}
        </div>

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Calendar className="h-4 w-4" />All Leave Applications</CardTitle></CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>From</TableHead>
                    <TableHead>To</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>{Array.from({ length: 7 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>
                    ))}</TableRow>
                  )) : requests.length > 0 ? requests.map((r: any) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.userName || "Student"}</TableCell>
                      <TableCell className="capitalize">{r.leaveType || "casual"}</TableCell>
                      <TableCell>{r.startDate}</TableCell>
                      <TableCell>{r.endDate}</TableCell>
                      <TableCell className="max-w-[150px] truncate">{r.reason || "—"}</TableCell>
                      <TableCell>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${statusBadge[r.status] || ""}`}>
                          {r.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        {r.status === "pending" ? (
                          <div className="flex justify-end gap-1">
                            <Button size="sm" variant="outline" className="text-emerald-600 border-emerald-300 hover:bg-emerald-50"
                              onClick={() => handleAction(r.id, "approved")}>
                              <CheckCircle2 className="h-3 w-3 mr-1" />Approve
                            </Button>
                            <Button size="sm" variant="outline" className="text-red-600 border-red-300 hover:bg-red-50"
                              onClick={() => handleAction(r.id, "rejected")}>
                              <XCircle className="h-3 w-3 mr-1" />Reject
                            </Button>
                          </div>
                        ) : <span className="text-xs text-muted-foreground">Reviewed</span>}
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow><TableCell colSpan={7} className="py-8 text-center text-muted-foreground">No leave requests yet.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </FacultyLayout>
  );
}
