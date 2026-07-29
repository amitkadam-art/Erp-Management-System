import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getBonafideRequests, updateBonafideStatus } from "@/lib/firestore";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Shield, CheckCircle2, XCircle, Download } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { logActivity } from "@/lib/activity-logger";
import { generateBonafidePDF } from "@/lib/pdf-generator";

const statusBadge: Record<string, string> = {
  pending:  "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  approved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
  rejected: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
};

export default function AdminBonafide() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    setIsLoading(true);
    try { const list = await getBonafideRequests(); setRequests(list); }
    catch { toast.error("Failed to load bonafide requests"); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleAction = async (req: any, status: "approved" | "rejected") => {
    try {
      await updateBonafideStatus(req.id, status);
      await logActivity({
        action: status === "approved" ? "APPROVE_BONAFIDE" : "REJECT_BONAFIDE",
        entityType: "bonafideRequest", entityId: req.id,
        details: `${status} bonafide for ${req.studentName || "student"}`,
        performedBy: user?.uid ?? "", performedByName: user?.name || user?.displayName || undefined, role: user?.role,
      });
      if (status === "approved") {
        generateBonafidePDF({
          studentName: req.studentName || "Student",
          rollNumber: req.rollNumber,
          department: req.department,
          semester: req.semester,
          purpose: req.purpose || "General Purpose",
          approvedDate: new Date().toISOString().split("T")[0],
          requestId: req.id,
        });
      }
      toast.success(`Bonafide request ${status}${status === "approved" ? " — Certificate generated!" : ""}`);
      load();
    } catch { toast.error("Failed to update status"); }
  };

  const handleDownload = (req: any) => {
    generateBonafidePDF({
      studentName: req.studentName || "Student",
      rollNumber: req.rollNumber,
      department: req.department,
      semester: req.semester,
      purpose: req.purpose || "General Purpose",
      approvedDate: req.reviewedAt ? new Date().toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
      requestId: req.id,
    });
  };

  const pendingCount = requests.filter((r: any) => r.status === "pending").length;

  return (
    <AdminLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Bonafide Certificates</h1>
          <p className="text-muted-foreground">Review bonafide requests and generate printable certificates</p>
        </div>

        <div className="flex gap-4">
          <Card className="flex-1">
            <CardContent className="pt-5 pb-5">
              <div className="flex items-center gap-3">
                <Shield className="h-8 w-8 text-amber-500" />
                <div>
                  <p className="text-2xl font-bold">{pendingCount}</p>
                  <p className="text-xs text-muted-foreground">Pending Requests</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="flex-1">
            <CardContent className="pt-5 pb-5">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                <div>
                  <p className="text-2xl font-bold">{requests.filter((r: any) => r.status === "approved").length}</p>
                  <p className="text-xs text-muted-foreground">Approved</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Bonafide Applications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Roll No</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Purpose</TableHead>
                    <TableHead>Applied</TableHead>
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
                      <TableCell className="font-medium">{r.studentName || "Unknown"}</TableCell>
                      <TableCell>{r.rollNumber || "—"}</TableCell>
                      <TableCell>{r.department || "—"}</TableCell>
                      <TableCell className="max-w-[160px] truncate">{r.purpose || "—"}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {r.appliedAt?.toDate ? r.appliedAt.toDate().toLocaleDateString("en-IN") : "—"}
                      </TableCell>
                      <TableCell>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${statusBadge[r.status] || ""}`}>
                          {r.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          {r.status === "pending" && (
                            <>
                              <Button size="sm" variant="outline" className="text-emerald-600 border-emerald-300 hover:bg-emerald-50"
                                onClick={() => handleAction(r, "approved")}>
                                <CheckCircle2 className="h-3 w-3 mr-1" />Approve
                              </Button>
                              <Button size="sm" variant="outline" className="text-red-600 border-red-300 hover:bg-red-50"
                                onClick={() => handleAction(r, "rejected")}>
                                <XCircle className="h-3 w-3 mr-1" />Reject
                              </Button>
                            </>
                          )}
                          {r.status === "approved" && (
                            <Button size="sm" variant="outline" onClick={() => handleDownload(r)}>
                              <Download className="h-3 w-3 mr-1" />PDF
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
                        No bonafide requests submitted yet.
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
