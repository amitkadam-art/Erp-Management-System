import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getLeaveRequests, applyLeave, updateLeaveStatus } from "@/lib/firestore";
import { useAuth } from "@/lib/auth-context";
import { ProtectedLayout } from "@/components/protected-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Plus, CheckCircle2, XCircle, Clock } from "lucide-react";
import { toast } from "sonner";

export default function Leave() {
  const { user, isAdmin } = useAuth();
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    leaveType: "casual",
    startDate: "",
    endDate: "",
    reason: "",
  });

  const loadData = async () => {
    setIsLoading(true);
    try {
      const list = await getLeaveRequests(isAdmin ? undefined : user?.uid);
      setLeaveRequests(list);
    } catch {
      setLeaveRequests([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.uid]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await applyLeave({
        userId: user?.uid,
        userName: user?.name || user?.displayName || user?.email,
        ...form,
      });
      toast.success("Leave application submitted");
      setOpen(false);
      loadData();
    } catch {
      toast.error("Failed to submit leave application");
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await updateLeaveStatus(id, status);
      toast.success(`Leave request ${status}`);
      loadData();
    } catch {
      toast.error("Failed to update request");
    }
  };

  return (
    <ProtectedLayout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Leave Requests</h1>
            <p className="text-muted-foreground">Apply for and track leave applications</p>
          </div>
          <Button onClick={() => setOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Apply for Leave
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Leave Applications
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
                    {isAdmin && <TableHead className="text-right">Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 6 }).map((_, j) => (
                          <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : leaveRequests.length > 0 ? (
                    leaveRequests.map((req) => (
                      <TableRow key={req.id}>
                        <TableCell className="font-medium">{req.userName || "User"}</TableCell>
                        <TableCell className="capitalize">{req.leaveType}</TableCell>
                        <TableCell>{req.startDate} to {req.endDate}</TableCell>
                        <TableCell>{req.reason}</TableCell>
                        <TableCell className="capitalize font-semibold">{req.status}</TableCell>
                        {isAdmin && req.status === "pending" && (
                          <TableCell className="text-right flex gap-1 justify-end">
                            <Button size="sm" variant="outline" onClick={() => handleStatusChange(req.id, "approved")}>
                              Approve
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => handleStatusChange(req.id, "rejected")}>
                              Reject
                            </Button>
                          </TableCell>
                        )}
                      </TableRow>
                    ))
                  ) : (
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

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Apply for Leave</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleApply} className="space-y-4 py-2">
              <div>
                <label className="text-sm font-medium">Leave Type</label>
                <Input required value={form.leaveType} onChange={(e) => setForm({ ...form, leaveType: e.target.value })} placeholder="Casual / Sick / Medical" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium">Start Date</label>
                  <Input type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm font-medium">End Date</label>
                  <Input type="date" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Reason</label>
                <Input required value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="State your reason" />
              </div>
              <Button type="submit" className="w-full">Submit Request</Button>
            </form>
          </DialogContent>
        </Dialog>
      </motion.div>
    </ProtectedLayout>
  );
}
