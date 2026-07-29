import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getAttendance, updateAttendance } from "@/lib/firestore";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ClipboardCheck, Search, Pencil } from "lucide-react";
import { toast } from "sonner";

export default function AdminAttendance() {
  const [records, setRecords] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [editId, setEditId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState("present");

  const load = async () => {
    setIsLoading(true);
    try { const list = await getAttendance(); setRecords(list); setFiltered(list); }
    catch { toast.error("Failed to load attendance"); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(records.filter((r: any) =>
      r.studentId?.toLowerCase().includes(q) ||
      r.studentName?.toLowerCase().includes(q) ||
      r.date?.includes(q)
    ));
  }, [search, records]);

  const handleEdit = async (id: string) => {
    try {
      await updateAttendance(id, { status: editStatus });
      toast.success("Attendance updated");
      setEditId(null);
      load();
    } catch { toast.error("Failed to update"); }
  };

  const present = records.filter((r: any) => r.status === "present").length;
  const absent = records.filter((r: any) => r.status === "absent").length;
  const total = records.length;
  const pct = total > 0 ? Math.round((present / total) * 100) : 0;

  const statusColor: Record<string, string> = {
    present: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
    absent:  "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
    late:    "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  };

  return (
    <AdminLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Attendance Records</h1>
          <p className="text-muted-foreground">View and edit all attendance records across the department</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          {[
            { label: "Total Records", value: total, color: "text-blue-600" },
            { label: "Present", value: present, color: "text-emerald-600" },
            { label: "Absent", value: absent, color: "text-red-600" },
            { label: "Attendance %", value: `${pct}%`, color: "text-violet-600" },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="pt-5 pb-5">
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search by student or date..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Edit</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? Array.from({ length: 6 }).map((_, i) => (
                    <TableRow key={i}>{Array.from({ length: 5 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>
                    ))}</TableRow>
                  )) : filtered.slice(0, 100).map((r: any) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.studentName || r.studentId || "—"}</TableCell>
                      <TableCell>{r.date}</TableCell>
                      <TableCell>{r.subjectName || r.subject || "—"}</TableCell>
                      <TableCell>
                        {editId === r.id ? (
                          <div className="flex items-center gap-2">
                            <Select value={editStatus} onValueChange={setEditStatus}>
                              <SelectTrigger className="h-7 w-28 text-xs"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="present">Present</SelectItem>
                                <SelectItem value="absent">Absent</SelectItem>
                                <SelectItem value="late">Late</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button size="sm" onClick={() => handleEdit(r.id)}>Save</Button>
                            <Button size="sm" variant="ghost" onClick={() => setEditId(null)}>Cancel</Button>
                          </div>
                        ) : (
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${statusColor[r.status] || ""}`}>
                            {r.status}
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {editId !== r.id && (
                          <Button variant="ghost" size="icon" onClick={() => { setEditId(r.id); setEditStatus(r.status); }}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {!isLoading && filtered.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                        No attendance records found.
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
