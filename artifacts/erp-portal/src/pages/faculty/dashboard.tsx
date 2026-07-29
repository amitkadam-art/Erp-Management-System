import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { getFacultyDashboardStats, getSubjects, getLeaveRequests } from "@/lib/firestore";
import { FacultyLayout } from "@/components/faculty-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Users, Calendar, ClipboardCheck } from "lucide-react";

export default function FacultyDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [pendingLeave, setPendingLeave] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user?.uid) return;
      try {
        const [s, subjs, leave] = await Promise.all([
          getFacultyDashboardStats(user.uid),
          getSubjects(user.uid),
          getLeaveRequests(),
        ]);
        setStats(s);
        setSubjects(subjs);
        setPendingLeave(leave.filter((l: any) => l.status === "pending").slice(0, 5));
      } catch {
        setStats({ assignedSubjects: 0, presentToday: 0, pendingLeave: 0 });
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [user?.uid]);

  const cards = [
    { title: "My Subjects",     value: stats?.assignedSubjects ?? 0, icon: BookOpen,      color: "from-amber-500 to-orange-500" },
    { title: "Present Today",   value: stats?.presentToday ?? 0,     icon: ClipboardCheck, color: "from-emerald-500 to-teal-500" },
    { title: "Pending Leaves",  value: stats?.pendingLeave ?? 0,     icon: Calendar,      color: "from-rose-500 to-pink-500" },
  ];

  return (
    <FacultyLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">
            Good morning, {user?.name || user?.displayName || "Professor"} 👋
          </h1>
          <p className="text-muted-foreground">
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {cards.map((card, i) => (
            <motion.div key={card.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Card className="overflow-hidden">
                <CardContent className="p-0">
                  <div className={`h-1 bg-gradient-to-r ${card.color}`} />
                  <div className="p-5 flex items-center gap-4">
                    <div className={`rounded-xl bg-gradient-to-br ${card.color} p-3`}>
                      <card.icon className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{card.title}</p>
                      {isLoading ? <Skeleton className="h-8 w-12 mt-1" /> : <p className="text-3xl font-bold">{card.value}</p>}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-amber-500" />
                My Subjects
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
                : subjects.length > 0 ? (
                  <div className="space-y-2">
                    {subjects.map((s: any) => (
                      <div key={s.id} className="flex items-center justify-between rounded-lg border p-3">
                        <div>
                          <p className="text-sm font-medium">{s.name}</p>
                          <p className="text-xs text-muted-foreground">{s.code || "—"} • Sem {s.semester}</p>
                        </div>
                        <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">{s.credits} Credits</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">No subjects assigned yet.</p>
                )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Calendar className="h-4 w-4 text-rose-500" />
                Pending Leave Requests
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
                : pendingLeave.length > 0 ? (
                  <div className="space-y-2">
                    {pendingLeave.map((l: any) => (
                      <div key={l.id} className="flex items-center justify-between rounded-lg border p-3">
                        <div>
                          <p className="text-sm font-medium">{l.userName || "Student"}</p>
                          <p className="text-xs text-muted-foreground">{l.startDate} – {l.endDate}</p>
                        </div>
                        <a href="/faculty/leave">
                          <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full cursor-pointer hover:bg-amber-200">Review →</span>
                        </a>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">No pending leave requests.</p>
                )}
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </FacultyLayout>
  );
}
