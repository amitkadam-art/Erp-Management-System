import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch, Router as WouterRouter } from "wouter";
import { ThemeProvider } from "@/lib/theme-provider";
import { AuthProvider } from "@/lib/auth-context";

// Landing & General Auth
import Landing from "@/pages/landing";
import LoginPage from "@/pages/login";
import SignupPage from "@/pages/signup";

// Admin Panel Pages
import AdminLoginPage from "@/pages/admin/login";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminStudents from "@/pages/admin/students";
import AdminFaculty from "@/pages/admin/faculty";
import AdminAttendance from "@/pages/admin/attendance";
import AdminLeave from "@/pages/admin/leave";
import AdminBonafide from "@/pages/admin/bonafide";
import AdminMarks from "@/pages/admin/marks";
import AdminSubjects from "@/pages/admin/subjects";
import AdminNotices from "@/pages/admin/notices";
import AdminActivityLogs from "@/pages/admin/activity-logs";

// Faculty Panel Pages
import FacultyLoginPage from "@/pages/faculty/login";
import FacultyDashboard from "@/pages/faculty/dashboard";
import FacultyAttendance from "@/pages/faculty/attendance";
import FacultyMarks from "@/pages/faculty/marks";
import FacultyLeave from "@/pages/faculty/leave";
import FacultyNotices from "@/pages/faculty/notices";

// Student Panel Pages
import StudentLoginPage from "@/pages/student/login";
import StudentDashboard from "@/pages/student/dashboard";
import StudentAttendance from "@/pages/student/attendance";
import StudentMarks from "@/pages/student/marks";
import StudentLeave from "@/pages/student/leave";
import StudentBonafide from "@/pages/student/bonafide";
import StudentNotices from "@/pages/student/notices";
import StudentProfile from "@/pages/student/profile";

// Legacy Pages
import Dashboard from "@/pages/dashboard";
import Students from "@/pages/students";
import Faculty from "@/pages/faculty";
import Departments from "@/pages/departments";
import Courses from "@/pages/courses";
import Attendance from "@/pages/attendance";
import Fees from "@/pages/fees";
import Leave from "@/pages/leave";
import Results from "@/pages/results";
import Notifications from "@/pages/notifications";
import Profile from "@/pages/profile";
import Settings from "@/pages/settings";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

const basePath = import.meta.env.BASE_URL ? import.meta.env.BASE_URL.replace(/\/$/, "") : "";

function Router() {
  return (
    <Switch>
      {/* Landing & Public Auth */}
      <Route path="/" component={Landing} />
      <Route path="/login" component={LoginPage} />
      <Route path="/signup" component={SignupPage} />
      <Route path="/sign-in" component={LoginPage} />
      <Route path="/sign-up" component={SignupPage} />

      {/* Admin Panel Routes */}
      <Route path="/admin/login" component={AdminLoginPage} />
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/admin/students" component={AdminStudents} />
      <Route path="/admin/faculty" component={AdminFaculty} />
      <Route path="/admin/attendance" component={AdminAttendance} />
      <Route path="/admin/leave" component={AdminLeave} />
      <Route path="/admin/bonafide" component={AdminBonafide} />
      <Route path="/admin/marks" component={AdminMarks} />
      <Route path="/admin/subjects" component={AdminSubjects} />
      <Route path="/admin/notices" component={AdminNotices} />
      <Route path="/admin/activity-logs" component={AdminActivityLogs} />

      {/* Faculty Panel Routes */}
      <Route path="/faculty/login" component={FacultyLoginPage} />
      <Route path="/faculty/dashboard" component={FacultyDashboard} />
      <Route path="/faculty/attendance" component={FacultyAttendance} />
      <Route path="/faculty/marks" component={FacultyMarks} />
      <Route path="/faculty/leave" component={FacultyLeave} />
      <Route path="/faculty/notices" component={FacultyNotices} />

      {/* Student Panel Routes */}
      <Route path="/student/login" component={StudentLoginPage} />
      <Route path="/student/dashboard" component={StudentDashboard} />
      <Route path="/student/attendance" component={StudentAttendance} />
      <Route path="/student/marks" component={StudentMarks} />
      <Route path="/student/leave" component={StudentLeave} />
      <Route path="/student/bonafide" component={StudentBonafide} />
      <Route path="/student/notices" component={StudentNotices} />
      <Route path="/student/profile" component={StudentProfile} />

      {/* Legacy Fallback Routes */}
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/students" component={Students} />
      <Route path="/faculty" component={Faculty} />
      <Route path="/departments" component={Departments} />
      <Route path="/courses" component={Courses} />
      <Route path="/attendance" component={Attendance} />
      <Route path="/fees" component={Fees} />
      <Route path="/leave" component={Leave} />
      <Route path="/results" component={Results} />
      <Route path="/notifications" component={Notifications} />
      <Route path="/profile" component={Profile} />
      <Route path="/settings" component={Settings} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="light">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <WouterRouter base={basePath}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
