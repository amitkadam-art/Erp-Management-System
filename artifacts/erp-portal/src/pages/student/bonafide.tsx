import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { getBonafideRequests, applyBonafide } from "@/lib/firestore";
import { StudentLayout } from "@/components/student-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Shield, Plus, Download } from "lucide-react";
import { toast } from "sonner";
import { generateBonafidePDF } from "@/lib/pdf-generator";

const statusBadge: Record<string, string> = {
  pending:  "bg-amber-100 text-amber-700",
  approved: "bg-emerald-100 text-emerald-700",
  rejected: "bg-red-100 text-red-700",
};

export default function StudentBonafide() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [purpose, setPurpose] = useState("");

  const load = async () => {
    if (!user?.uid) return;
    setIsLoading(true);
    try {
      const list = await getBonafideRequests(user.uid);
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
    if (!purpose.trim()) { toast.error("Please enter a purpose"); return; }
    try {
      await applyBonafide({
        purpose,
        userId: user?.uid,
        studentName: user?.name || user?.displayName || "Student",
        rollNumber: user?.rollNumber || "",
        department: user?.department || "",
        semester: user?.semester || 1,
      });
      toast.success("Bonafide request submitted!");
      setShowForm(false);
      setPurpose("");
      load();
    } catch {
      toast.error("Failed to submit request");
    }
  };

  const handleDownload = (req: any) => {
    generateBonafidePDF({
      studentName: req.studentName || user?.name || user?.displayName || "Student",
      rollNumber: req.rollNumber || user?.rollNumber,
      department: req.department || user?.department,
      semester: req.semester || user?.semester,
      purpose: req.purpose || "General Purpose",
      approvedDate: new Date().toISOString().split("T")[0],
      requestId: req.id,
    });
  };

  return (
    <StudentLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Bonafide Certificate</h1>
            <p className="text-muted-foreground">Request bonafide certificate for bank, passport, or scholarship</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="mr-2 h-4 w-4" />{showForm ? "Cancel" : "Request Certificate"}
          </Button>
        </div>

        {showForm && (
          <Card className="border-dashed border-emerald-500/50">
            <CardHeader><CardTitle className="text-base">Bonafide Request Form</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Purpose for Certificate *</label>
                  <select className="w-full mt-1 rounded-md border bg-background px-3 py-2 text-sm" value={purpose} onChange={(e) => setPurpose(e.target.value)} required>
                    <option value="">Select purpose...</option>
                    <option value="Education Loan Application">Education Loan Application</option>
                    <option value="Passport Verification">Passport Verification</option>
                    <option value="Scholarship Application">Scholarship Application</option>
                    <option value="Bus / Train Pass Concession">Bus / Train Pass Concession</option>
                    <option value="Internship / Training Verification">Internship / Training Verification</option>
                    <option value="General Purpose">General Purpose</option>
                  </select>
                </div>
                <Button type="submit" className="w-full">Submit Request</Button>
              </form>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Shield className="h-4 w-4" />My Bonafide Requests</CardTitle></CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Purpose</TableHead>
                    <TableHead>Requested Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}>{Array.from({ length: 4 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>
                    ))}</TableRow>
                  )) : requests.length > 0 ? requests.map((r: any) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.purpose}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {r.appliedAt?.toDate ? r.appliedAt.toDate().toLocaleDateString("en-IN") : "Recent"}
                      </TableCell>
                      <TableCell>
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium capitalize ${statusBadge[r.status] || ""}`}>
                          {r.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        {r.status === "approved" ? (
                          <Button size="sm" variant="outline" onClick={() => handleDownload(r)}>
                            <Download className="h-3 w-3 mr-1" />Download PDF
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">Awaiting Admin Approval</span>
                        )}
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow><TableCell colSpan={4} className="py-8 text-center text-muted-foreground">No bonafide certificates requested yet.</TableCell></TableRow>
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
