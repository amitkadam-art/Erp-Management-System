import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getStudents, markAttendance, getAttendance } from "@/lib/firestore";
import { FacultyLayout } from "@/components/faculty-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ClipboardCheck, CheckCircle2, XCircle, Clock } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";

type AttStatus = "present" | "absent" | "late";

export default function FacultyAttendance() {
  const { user } = useAuth();
  const [students, setStudents] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<Record<string, AttStatus>>({});
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [subject, setSubject] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const s = await getStudents();
        setStudents(s);
        const defaultAtt: Record<string, AttStatus> = {};
        s.forEach((st: any) => { defaultAtt[st.id] = "present"; });
        setAttendance(defaultAtt);
        const h = await getAttendance();
        setHistory(h.slice(0, 50));
      } catch { toast.error("Failed to load students"); }
      finally { setIsLoading(false); }
    })();
  }, []);

  const setStatus = (id: string, status: AttStatus) => setAttendance((p) => ({ ...p, [id]: status }));

  const handleSubmit = async () => {
    if (!subject) { toast.error("Please enter a subject name first"); return; }
    setIsSaving(true);
    try {
      const month = date.slice(0, 7);
      await Promise.all(
        students.map((s: any) =>
          markAttendance({
            studentId: s.id,
            studentName: s.name,
            date,
            month,
            subject,
            status: attendance[s.id] || "absent",
            markedBy: user?.uid,
            markedByName: user?.name || user?.displayName,
          })
        )
      );
      toast.success(`Attendance saved for ${students.length} students!`);
    } catch { toast.error("Failed to save attendance"); }
    finally { setIsSaving(false); }
  };

  const presentCount = Object.values(attendance).filter((s) => s === "present").length;
  const absentCount = Object.values(attendance).filter((s) => s === "absent").length;
  const lateCount = Object.values(attendance).filter((s) => s === "late").length;

  return (
    <FacultyLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Mark Attendance</h1>
          <p className="text-muted-foreground">Record attendance for your class</p>
        </div>

        <Card>
          <CardHeader><CardTitle className="text-base">Session Details</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium">Date</label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium">Subject *</label>
              <Input placeholder="e.g. Data Structures" value={subject} onChange={(e) => setSubject(e.target.value)} />
            </div>
          </CardContent>
        </Card>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Present", value: presentCount, icon: CheckCircle2, color: "text-emerald-600" },
            { label: "Absent", value: absentCount, icon: XCircle, color: "text-red-600" },
            { label: "Late", value: lateCount, icon: Clock, color: "text-amber-600" },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="pt-4 pb-4 flex items-center gap-3">
                <s.icon className={`h-7 w-7 ${s.color}`} />
                <div><p className={`text-2xl font-bold ${s.color}`}>{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4" />
                Student List ({students.length})
              </CardTitle>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => students.forEach((s) => setStatus(s.id, "present"))}>All Present</Button>
                <Button size="sm" variant="outline" onClick={() => students.forEach((s) => setStatus(s.id, "absent"))}>All Absent</Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
            ) : students.length > 0 ? (
              <div className="space-y-2">
                {students.map((s: any) => {
                  const status = attendance[s.id] || "present";
                  return (
                    <div key={s.id} className={`flex items-center justify-between rounded-lg border p-3 transition-colors ${
                      status === "present" ? "border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/10"
                        : status === "absent" ? "border-red-200 bg-red-50/50 dark:bg-red-950/10"
                        : "border-amber-200 bg-amber-50/50 dark:bg-amber-950/10"
                    }`}>
                      <div>
                        <p className="text-sm font-medium">{s.name}</p>
                        <p className="text-xs text-muted-foreground">{s.rollNumber || "N/A"} • Sem {s.semester}</p>
                      </div>
                      <div className="flex gap-1">
                        {(["present", "absent", "late"] as AttStatus[]).map((st) => (
                          <button key={st} onClick={() => setStatus(s.id, st)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-all ${
                              status === st
                                ? st === "present" ? "bg-emerald-600 text-white" : st === "absent" ? "bg-red-600 text-white" : "bg-amber-500 text-white"
                                : "bg-muted text-muted-foreground hover:bg-muted/80"
                            }`}>
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No students found. Add students from the Admin panel first.</p>
            )}

            {students.length > 0 && (
              <Button className="w-full mt-4" size="lg" onClick={handleSubmit} disabled={isSaving}>
                {isSaving ? (
                  <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving…</span>
                ) : `Save Attendance for ${date}`}
              </Button>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </FacultyLayout>
  );
}
