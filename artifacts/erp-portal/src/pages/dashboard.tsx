import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { getDashboardStats, getAttendance, getFees } from "@/lib/firestore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, GraduationCap, Building2, BookOpen, Calendar, DollarSign, TrendingUp, Clock } from "lucide-react";
import { ProtectedLayout } from "@/components/protected-layout";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const dashboardData = await getDashboardStats();
        setStats(dashboardData);
      } catch {
        setStats({
          totalStudents: 0,
          totalFaculty: 0,
          totalStaff: 0,
          totalDepartments: 0,
          totalCourses: 0,
          pendingFees: 0,
          todayAttendanceRate: 0,
          activeLeaveRequests: 0,
        });
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const statCards = [
    { title: "Total Students", value: stats?.totalStudents || 0, icon: GraduationCap, color: "text-blue-600" },
    { title: "Faculty Members", value: stats?.totalFaculty || 0, icon: Users, color: "text-purple-600" },
    { title: "Pending Fees", value: `$${stats?.pendingFees?.toLocaleString() || 0}`, icon: DollarSign, color: "text-red-600" },
    { title: "Leave Requests", value: stats?.activeLeaveRequests || 0, icon: Calendar, color: "text-amber-600" },
  ];

  return (
    <ProtectedLayout>
      <div className="space-y-6">
        {/* Greeting */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {user?.name || user?.displayName || user?.email || "User"}!
          </h1>
          <p className="text-muted-foreground">
            Here's what's happening with your institution today.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
            >
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-8 w-24" />
                  ) : (
                    <div className="text-2xl font-bold">{stat.value}</div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </ProtectedLayout>
  );
}
