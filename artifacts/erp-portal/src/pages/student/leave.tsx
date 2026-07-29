import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { getLeaveRequests, applyLeave } from "@/lib/firestore";
import { StudentLayout } from "@/components/student-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Plus } from "lucide-react";
import { toast } from "sonner";

const statusBadge: Record<string, string> = {
  pending:  "bg-amber-100 text-amber-700",
  approved: "bg-emerald-100 text-emerald-700",
  rejected: "bg-red-100 text-red-700",
};

export default function StudentLeave() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    leaveType: "casual",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
    reason: "",
  });

  const load = async () => {
    if (!user?.uid) return;
    setIsLoading(true);
    try {
      const list = await getLeaveRequests(user.uid);
      setRequests(list);
    } catch {
      toast.error("Failed to load");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { load(); }, [user?.uid]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.reason.trim()) { toast.error("Please provide a reason"); return; }
    try {
      await applyLeave({
        ...form,
        userId: user?.uid,
        userName: user?.name || user?.displayName || "Student",
        rollNumber: user?.rollNumber || "",
        department: user?.department || "",
      });
      toast.success("Leave application submitted!");
      setShowForm(false);
      setForm({ leaveType: "casual", startDate: new Date().toISOString().split("T")[0], endDate: new Date().toISOString().split("T")[0], reason: "" });
      load();
    } catch {
      toast.error("Failed to apply leave");
    }
  };

  return (
    <StudentLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Apply for Leave</h1>
            <p className="text-muted-foreground">Submit leave applications and track approval status</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="mr-2 h-4 w-4" />{showForm ? "Cancel" : "New Application"}
          </Button>
        </div>

        {showForm && (
          <Card className="border-dashed border-emerald-500/50">
            <CardHeader><CardTitle className="text-base">Leave Application Form</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium">Leave Type</label>
                    <select className="w-full mt-1 rounded-md border bg-background px-3 py-2 text-sm" value={form.leaveType} onChange={(e) => setForm(p => ({ ...p, leaveType: e.target.value }))}>
                      <option value="casual">Casual Leave</option>
                      <option value="medical">Medical Leave</option>
                      <option value="duty">On Duty Leave</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Start Date</label>
                    <Input type="date" value={form.startDate} onChange={(e) => setForm(p => ({ ...p, startDate: e.target.value }))} />
                  </div>
                  <div>
                    <label className="text-sm font-medium">End Date</label>
                    <Input type="date" value={form.endDate} onChange={(e) => setForm(p => ({ ...p, endDate: e.target.value }))} />
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium">Reason *</label>
                    <textarea required value={form.reason} onChange={(e) => setForm(p => ({ ...p, reason: e.target.value }))}
                      placeholder="Reason for leave..."
                      className="w-full mt-1 rounded-md border bg-background px-3 py-2 text-sm min-h-20 resize-y focus:outline-none focus:ring-2 focus:ring-ring" />
                  </div>
                </div>
                <Button type="submit" className="w-full">Submit Application</Button>
              </form>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Calendar className="h-4 w-4" />My Leave History</CardTitle></CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>From</TableHead>
                    <TableHead>To</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>{Array.from({ length: 5 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>
                    ))}</TableRow>
                  )) : requests.length > 0 ? requests.map((r: any) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium capitalize">{r.leaveType || "casual"}</TableCell>
                      <TableCell>{r.startDate}</TableCell>
                      <TableCell>{r.endDate}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{r.reason || "—"}</TableCell>
                      <TableCell>
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium capitalize ${statusBadge[r.status] || ""}`}>
                          {r.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow><TableCell colSpan={5} className="py-8 text-center text-muted-foreground">No leave applications submitted yet.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </StudentLayout>
  );
}
