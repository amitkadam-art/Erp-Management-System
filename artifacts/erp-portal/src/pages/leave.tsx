import { useState } from "react";
import { motion } from "framer-motion";
import { useListLeaveRequests, useCreateLeaveRequest, useApproveLeaveRequest, useRejectLeaveRequest, getListLeaveRequestsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ProtectedLayout } from "@/components/protected-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Plus, CheckCircle2, XCircle, Clock, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const statusConfig: Record<string, { className: string; icon: React.ReactNode }> = {
  pending: { className: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200", icon: <Clock className="h-3 w-3" /> },
  approved: { className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200", icon: <CheckCircle2 className="h-3 w-3" /> },
  rejected: { className: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200", icon: <XCircle className="h-3 w-3" /> },
  cancelled: { className: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200", icon: <AlertCircle className="h-3 w-3" /> },
};

export default function Leave() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ leaveType: "casual", startDate: "", endDate: "", reason: "" });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: requests, isLoading } = useListLeaveRequests({});
  const createLeave = useCreateLeaveRequest();
  const approveLeave = useApproveLeaveRequest();
  const rejectLeave = useRejectLeaveRequest();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createLeave.mutateAsync({ data: form });
      await queryClient.invalidateQueries({ queryKey: getListLeaveRequestsQueryKey({}) });
      toast({ title: "Leave request submitted", description: "Your request is pending approval." });
      setOpen(false);
      setForm({ leaveType: "casual", startDate: "", endDate: "", reason: "" });
    } catch {
      toast({ title: "Error", description: "Failed to submit leave request.", variant: "destructive" });
    }
  };

  const handleApprove = async (id: number) => {
    await approveLeave.mutateAsync({ id });
    await queryClient.invalidateQueries({ queryKey: getListLeaveRequestsQueryKey({}) });
    toast({ title: "Approved", description: "Leave request approved." });
  };

  const handleReject = async (id: number) => {
    await rejectLeave.mutateAsync({ id, data: { rejectionReason: "Not approved at this time." } });
    await queryClient.invalidateQueries({ queryKey: getListLeaveRequestsQueryKey({}) });
    toast({ title: "Rejected", description: "Leave request rejected." });
  };

  const list = (requests as any[]) ?? [];
  const pending = list.filter((r) => r.status === "pending").length;
  const approved = list.filter((r) => r.status === "approved").length;
  const rejected = list.filter((r) => r.status === "rejected").length;

  return (
    <ProtectedLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Leave Requests</h1>
            <p className="text-muted-foreground">Manage leave applications and approvals</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" />Apply for Leave</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>New Leave Request</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                <div className="space-y-1">
                  <Label>Leave Type</Label>
                  <Select value={form.leaveType} onValueChange={(v) => setForm({ ...form, leaveType: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["casual", "sick", "emergency", "maternity", "other"].map((t) => (
                        <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Start Date</Label>
                    <Input type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label>End Date</Label>
                    <Input type="date" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label>Reason</Label>
                  <Textarea required placeholder="Reason for leave…" rows={3} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={createLeave.isPending}>Submit</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Pending", value: pending, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-900/20" },
            { label: "Approved", value: approved, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-900/20" },
            { label: "Rejected", value: rejected, color: "text-red-500", bg: "bg-red-50 dark:bg-red-900/20" },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className={`pt-6 ${s.bg} rounded-lg`}>
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Table */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Calendar className="h-5 w-5" />All Requests</CardTitle></CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Start</TableHead>
                    <TableHead>End</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading
                    ? Array.from({ length: 3 }).map((_, i) => (
                        <TableRow key={i}>
                          {Array.from({ length: 7 }).map((_, j) => (
                            <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>
                          ))}
                        </TableRow>
                      ))
                    : list.length > 0
                    ? list.map((r: any) => {
                        const cfg = statusConfig[r.status] ?? statusConfig.pending;
                        return (
                          <TableRow key={r.id}>
                            <TableCell className="font-medium">User #{r.userId}</TableCell>
                            <TableCell className="capitalize">{r.leaveType}</TableCell>
                            <TableCell>{r.startDate}</TableCell>
                            <TableCell>{r.endDate}</TableCell>
                            <TableCell className="max-w-xs truncate text-sm text-muted-foreground">{r.reason}</TableCell>
                            <TableCell>
                              <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${cfg.className}`}>
                                {cfg.icon}{r.status}
                              </span>
                            </TableCell>
                            <TableCell>
                              {r.status === "pending" && (
                                <div className="flex gap-1">
                                  <Button size="sm" variant="outline" className="h-7 text-xs text-emerald-600" onClick={() => handleApprove(r.id)}>Approve</Button>
                                  <Button size="sm" variant="outline" className="h-7 text-xs text-red-600" onClick={() => handleReject(r.id)}>Reject</Button>
                                </div>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    : (
                        <TableRow>
                          <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">No leave requests found.</TableCell>
                        </TableRow>
                      )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </ProtectedLayout>
  );
}
