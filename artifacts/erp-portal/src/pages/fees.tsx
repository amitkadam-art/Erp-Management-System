import { motion } from "framer-motion";
import { useListFees, useGetFeeSummary, usePayFee, getListFeesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ProtectedLayout } from "@/components/protected-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { DollarSign, TrendingUp, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200" },
  paid: { label: "Paid", className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200" },
  overdue: { label: "Overdue", className: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200" },
  partial: { label: "Partial", className: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200" },
};

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

export default function Fees() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: feesData, isLoading } = useListFees({});
  const { data: summary } = useGetFeeSummary();
  const payFee = usePayFee();

  const handlePay = async (id: number, amount: number) => {
    try {
      await payFee.mutateAsync({ id, data: { paidAmount: amount, paymentMode: "online" } });
      await queryClient.invalidateQueries({ queryKey: getListFeesQueryKey({}) });
      toast({ title: "Payment recorded", description: "Fee payment marked as paid." });
    } catch {
      toast({ title: "Error", description: "Failed to process payment.", variant: "destructive" });
    }
  };

  return (
    <ProtectedLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Fee Management</h1>
          <p className="text-muted-foreground">Manage student fees and track payments</p>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Billed", value: fmt(summary?.totalBilled ?? 0), icon: DollarSign, color: "text-blue-500" },
            { label: "Collected", value: fmt(summary?.totalCollected ?? 0), icon: CheckCircle2, color: "text-emerald-500" },
            { label: "Pending", value: fmt(summary?.totalPending ?? 0), icon: Clock, color: "text-amber-500" },
            { label: "Overdue", value: fmt(summary?.totalOverdue ?? 0), icon: AlertCircle, color: "text-red-500" },
          ].map((stat) => (
            <Card key={stat.label}>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className={`rounded-lg bg-muted p-2 ${stat.color}`}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-xl font-bold">{stat.value}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Fee Records Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Fee Records
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student ID</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Paid</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading
                    ? Array.from({ length: 4 }).map((_, i) => (
                        <TableRow key={i}>
                          {Array.from({ length: 7 }).map((_, j) => (
                            <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>
                          ))}
                        </TableRow>
                      ))
                    : feesData?.fees && (feesData.fees as any[]).length > 0
                    ? (feesData.fees as any[]).map((fee: any) => {
                        const cfg = statusConfig[fee.status] ?? statusConfig.pending;
                        return (
                          <TableRow key={fee.id}>
                            <TableCell className="font-medium">#{fee.studentId}</TableCell>
                            <TableCell className="capitalize">{fee.feeType}</TableCell>
                            <TableCell>{fmt(Number(fee.amount))}</TableCell>
                            <TableCell>{fee.dueDate}</TableCell>
                            <TableCell>{fee.paidAmount ? fmt(Number(fee.paidAmount)) : "—"}</TableCell>
                            <TableCell>
                              <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${cfg.className}`}>
                                {cfg.label}
                              </span>
                            </TableCell>
                            <TableCell>
                              {(fee.status === "pending" || fee.status === "overdue") && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 text-xs"
                                  onClick={() => handlePay(fee.id, Number(fee.amount))}
                                  disabled={payFee.isPending}
                                >
                                  Mark Paid
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    : (
                        <TableRow>
                          <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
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
