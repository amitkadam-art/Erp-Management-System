import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { getDashboardStats, getStudents, getFacultyList } from "@/lib/firestore";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  GraduationCap, Users, ClipboardCheck, Calendar, Shield, TrendingUp,
  AlertTriangle, CheckCircle2,
} from "lucide-react";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [recentStudents, setRecentStudents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [s, students, faculty] = await Promise.all([
          getDashboardStats(),
          getStudents(),
          getFacultyList(),
        ]);
        setStats({ ...s, totalFaculty: faculty.length });
        setRecentStudents(students.slice(0, 5));
      } catch {
        setStats({ totalStudents: 0, totalFaculty: 0, pendingFees: 0, activeLeaveRequests: 0, pendingBonafide: 0 });
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const cards = [
    { title: "Total Students",    value: stats?.totalStudents ?? 0,           icon: GraduationCap, color: "from-blue-500 to-cyan-500",    bg: "bg-blue-50 dark:bg-blue-950/30" },
    { title: "Total Faculty",     value: stats?.totalFaculty ?? 0,            icon: Users,         color: "from-violet-500 to-purple-600", bg: "bg-violet-50 dark:bg-violet-950/30" },
    { title: "Pending Leave Req", value: stats?.activeLeaveRequests ?? 0,     icon: Calendar,      color: "from-amber-500 to-orange-500",  bg: "bg-amber-50 dark:bg-amber-950/30" },
    { title: "Pending Bonafide",  value: stats?.pendingBonafide ?? 0,         icon: Shield,        color: "from-emerald-500 to-teal-500",  bg: "bg-emerald-50 dark:bg-emerald-950/30" },
    { title: "Pending Fees",      value: `₹${(stats?.pendingFees ?? 0).toLocaleString()}`, icon: TrendingUp, color: "from-rose-500 to-pink-500", bg: "bg-rose-50 dark:bg-rose-950/30" },
  ];

  return (
    <AdminLayout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        {/* Greeting */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome, {user?.name || user?.displayName || "Admin"} 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's your department overview for today — {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {cards.map((card, i) => (
            <motion.div key={card.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <Card className="overflow-hidden">
                <CardContent className="p-0">
                  <div className={`h-1 bg-gradient-to-r ${card.color}`} />
                  <div className="p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{card.title}</p>
                        {isLoading ? (
                          <Skeleton className="h-8 w-16 mt-2" />
                        ) : (
                          <p className="text-3xl font-bold mt-1">{card.value}</p>
                        )}
                      </div>
                      <div className={`rounded-xl p-2 ${card.bg}`}>
                        <card.icon className={`h-5 w-5 bg-gradient-to-r ${card.color} bg-clip-text`} style={{ color: "transparent" }} />
                        <card.icon className="h-5 w-5 text-muted-foreground" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-blue-500" />
                Recently Added Students
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-10 w-full" />)}
                </div>
              ) : recentStudents.length > 0 ? (
                <div className="space-y-2">
                  {recentStudents.map((s: any) => (
                    <div key={s.id} className="flex items-center justify-between rounded-lg border p-3">
                      <div>
                        <p className="text-sm font-medium">{s.name}</p>
                        <p className="text-xs text-muted-foreground">{s.rollNumber || "N/A"} • {s.department || "N/A"}</p>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                        {s.status || "active"}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No students yet. Add students from the Students section.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Pending Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { label: "Leave Requests", count: stats?.activeLeaveRequests ?? 0, color: "text-amber-600 bg-amber-50", icon: Calendar, href: "/admin/leave" },
                  { label: "Bonafide Requests", count: stats?.pendingBonafide ?? 0, color: "text-violet-600 bg-violet-50", icon: Shield, href: "/admin/bonafide" },
                ].map((item) => (
                  <a key={item.label} href={item.href}>
                    <div className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 cursor-pointer transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`rounded-lg p-2 ${item.color}`}>
                          <item.icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{item.label}</p>
                          <p className="text-xs text-muted-foreground">Awaiting your review</p>
                        </div>
                      </div>
                      {isLoading ? (
                        <Skeleton className="h-7 w-10" />
                      ) : (
                        <span className={`text-lg font-bold ${item.count > 0 ? "text-amber-500" : "text-emerald-500"}`}>
                          {item.count}
                        </span>
                      )}
                    </div>
                  </a>
                ))}
                {!isLoading && stats?.activeLeaveRequests === 0 && stats?.pendingBonafide === 0 && (
                  <div className="flex items-center gap-2 text-emerald-600 text-sm pt-2">
                    <CheckCircle2 className="h-4 w-4" />
                    All caught up! No pending actions.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </AdminLayout>
  );
}
