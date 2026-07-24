import { motion } from "framer-motion";
import { useGetMe, getGetMeQueryKey, useGetDashboardStats, getGetDashboardStatsQueryKey, useGetRecentActivity, getGetRecentActivityQueryKey, useGetAttendanceTrend, getGetAttendanceTrendQueryKey, useGetFeeTrend, getGetFeeTrendQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, GraduationCap, Building2, BookOpen, Calendar, DollarSign, TrendingUp, Clock } from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { ProtectedLayout } from "@/components/protected-layout";

export default function Dashboard() {
  const { data: user, isLoading: userLoading } = useGetMe({ query: { queryKey: getGetMeQueryKey() } });
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats({ query: { queryKey: getGetDashboardStatsQueryKey() } });
  const { data: activities, isLoading: activitiesLoading } = useGetRecentActivity({ limit: 10 }, { query: { queryKey: getGetRecentActivityQueryKey({ limit: 10 }) } });
  const { data: attendanceTrend, isLoading: attendanceLoading } = useGetAttendanceTrend({ query: { queryKey: getGetAttendanceTrendQueryKey() } });
  const { data: feeTrend, isLoading: feeLoading } = useGetFeeTrend({ query: { queryKey: getGetFeeTrendQueryKey() } });

  const statCards = [
    { title: "Total Students", value: stats?.totalStudents || 0, icon: GraduationCap, color: "text-blue-600" },
    { title: "Faculty Members", value: stats?.totalFaculty || 0, icon: Users, color: "text-purple-600" },
    { title: "Staff", value: stats?.totalStaff || 0, icon: Users, color: "text-green-600" },
    { title: "Departments", value: stats?.totalDepartments || 0, icon: Building2, color: "text-orange-600" },
    { title: "Courses", value: stats?.totalCourses || 0, icon: BookOpen, color: "text-cyan-600" },
    { title: "Pending Fees", value: `$${stats?.pendingFees?.toLocaleString() || 0}`, icon: DollarSign, color: "text-red-600" },
    { title: "Today's Attendance", value: `${stats?.todayAttendanceRate || 0}%`, icon: TrendingUp, color: "text-emerald-600" },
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
            {userLoading ? (
              <Skeleton className="h-9 w-64" />
            ) : (
              `Welcome back, ${user?.name || "User"}!`
            )}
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
                  {statsLoading ? (
                    <Skeleton className="h-8 w-24" />
                  ) : (
                    <div className="text-2xl font-bold">{stat.value}</div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Attendance Trend</CardTitle>
              </CardHeader>
              <CardContent>
                {attendanceLoading ? (
                  <Skeleton className="h-[300px] w-full" />
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={attendanceTrend || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="present" fill="hsl(var(--primary))" name="Present" />
                      <Bar dataKey="absent" fill="hsl(var(--destructive))" name="Absent" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Fee Collection Trend</CardTitle>
              </CardHeader>
              <CardContent>
                {feeLoading ? (
                  <Skeleton className="h-[300px] w-full" />
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={feeTrend || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="collected" stroke="hsl(var(--primary))" strokeWidth={2} name="Collected" />
                      <Line type="monotone" dataKey="pending" stroke="hsl(var(--destructive))" strokeWidth={2} name="Pending" />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {activitiesLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {activities && activities.length > 0 ? (
                    activities.map((activity) => (
                      <div key={activity.id} className="flex items-start gap-4 rounded-lg border border-border p-4">
                        <Clock className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">{activity.description}</p>
                          {activity.actor && (
                            <p className="text-xs text-muted-foreground">by {activity.actor}</p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            {new Date(activity.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-sm text-muted-foreground">No recent activity</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </ProtectedLayout>
  );
}
