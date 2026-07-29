import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getFees, addFee, payFee } from "@/lib/firestore";
import { useAuth } from "@/lib/auth-context";
import { ProtectedLayout } from "@/components/protected-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { DollarSign, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200" },
  paid: { label: "Paid", className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200" },
  overdue: { label: "Overdue", className: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200" },
};

export default function Fees() {
  const { user, isAdmin, isStudent } = useAuth();
  const [fees, setFees] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const list = await getFees();
      if (isStudent) {
        // Filter fees for logged in student
        const filtered = list.filter(
          (f: any) =>
            f.studentId === user?.uid ||
            f.studentName?.toLowerCase() === (user?.name || user?.displayName || "").toLowerCase()
        );
        setFees(filtered);
      } else {
        setFees(list);
      }
    } catch {
      setFees([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.uid, isStudent]);

  const handlePay = async (id: string) => {
    try {
      await payFee(id);
      toast.success(isStudent ? "Payment processed successfully!" : "Fee marked as paid");
      loadData();
    } catch {
      toast.error("Failed to update fee status");
    }
  };

  const totalCollected = fees.filter((f) => f.status === "paid").reduce((sum, f) => sum + Number(f.amount || 0), 0);
  const totalPending = fees.filter((f) => f.status === "pending").reduce((sum, f) => sum + Number(f.amount || 0), 0);

  return (
    <ProtectedLayout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">
            {isStudent ? "My Fee Statements" : "Fee Management"}
          </h1>
          <p className="text-muted-foreground">
            {isStudent ? "Track your tuition payments and pay pending dues" : "Track tuition and fee payments"}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-500">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    {isStudent ? "Total Paid" : "Total Collected"}
                  </p>
                  <p className="text-2xl font-bold">${totalCollected.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-amber-500/10 p-2 text-amber-500">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    {isStudent ? "Pending Dues" : "Pending Collections"}
                  </p>
                  <p className="text-2xl font-bold">${totalPending.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              {isStudent ? "Fee Invoices & Receipts" : "Fee Records"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    {!isStudent && <TableHead>Student</TableHead>}
                    <TableHead>Fee Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: isStudent ? 4 : 5 }).map((_, j) => (
                          <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : fees.length > 0 ? (
                    fees.map((f) => (
                      <TableRow key={f.id}>
                        {!isStudent && (
                          <TableCell className="font-medium">{f.studentName || `Student #${f.studentId}`}</TableCell>
                        )}
                        <TableCell>{f.type || "Tuition Fee"}</TableCell>
                        <TableCell>${Number(f.amount || 0).toLocaleString()}</TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusConfig[f.status]?.className || ""}`}>
                            {statusConfig[f.status]?.label || f.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          {f.status === "pending" && (
                            <Button size="sm" onClick={() => handlePay(f.id)}>
                              {isStudent ? "Pay Online" : "Mark Paid"}
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={isStudent ? 4 : 5} className="py-8 text-center text-muted-foreground">
                        No fee records found.
                      </TableCell>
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
