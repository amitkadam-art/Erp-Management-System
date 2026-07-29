import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, ClipboardCheck, FileText, Calendar, Megaphone,
  LogOut, ChevronLeft, GraduationCap, Shield, User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth, canAccess } from "@/lib/auth-context";
import { Redirect } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

const navItems = [
  { name: "My Dashboard",  href: "/student/dashboard",  icon: LayoutDashboard },
  { name: "Attendance",    href: "/student/attendance",  icon: ClipboardCheck },
  { name: "Marks & Grades",href: "/student/marks",       icon: FileText },
  { name: "Leave Request", href: "/student/leave",       icon: Calendar },
  { name: "Bonafide",      href: "/student/bonafide",    icon: Shield },
  { name: "Notices",       href: "/student/notices",     icon: Megaphone },
  { name: "My Profile",    href: "/student/profile",     icon: User },
];

interface StudentLayoutProps { children: React.ReactNode }

export function StudentLayout({ children }: StudentLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [location, navigate] = useLocation();
  const { user, role, isLoading, signOut } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Skeleton className="h-10 w-72" />
      </div>
    );
  }

  if (!user) return <Redirect to="/student/login" />;
  if (role !== "student") return <Redirect to="/student/login" />;

  const displayName = user?.name || user?.displayName || user?.email || "Student";
  const initials = displayName.slice(0, 2).toUpperCase();

  const handleLogout = async () => {
    await signOut();
    navigate("/student/login");
  };

  return (
    <div className="flex min-h-screen bg-background">
      <aside className={cn(
        "fixed left-0 top-0 z-40 h-screen bg-slate-900 border-r border-slate-800 transition-all duration-300",
        collapsed ? "w-20" : "w-64"
      )}>
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center border-b border-slate-800 px-4 gap-3">
            <div className="rounded-xl bg-emerald-600 p-2 shrink-0">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            {!collapsed && (
              <div>
                <p className="text-white font-bold text-sm">EduERP</p>
                <p className="text-emerald-400 text-xs">Student Portal</p>
              </div>
            )}
            <button onClick={() => setCollapsed(!collapsed)} className="ml-auto text-slate-400 hover:text-white">
              <ChevronLeft className={cn("h-5 w-5 transition-transform", collapsed && "rotate-180")} />
            </button>
          </div>

          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const active = location === item.href;
              return (
                <Link key={item.href} href={item.href}>
                  <div className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium cursor-pointer transition-all",
                    active
                      ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/50"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  )}>
                    <item.icon className="h-5 w-5 shrink-0" />
                    {!collapsed && <span>{item.name}</span>}
                  </div>
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-slate-800 p-3">
            {!collapsed && (
              <div className="flex items-center gap-3 mb-3 p-2 rounded-xl bg-slate-800">
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="bg-emerald-600 text-white font-bold text-sm">{initials}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-semibold truncate">{displayName}</p>
                  <p className="text-emerald-400 text-xs capitalize">{role}</p>
                </div>
              </div>
            )}
            <Button
              variant="ghost"
              size={collapsed ? "icon" : "default"}
              className="w-full text-red-400 hover:bg-red-500/10 hover:text-red-300"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              {!collapsed && <span className="ml-2">Log out</span>}
            </Button>
          </div>
        </div>
      </aside>

      <div className={cn("flex-1 transition-all duration-300", collapsed ? "pl-20" : "pl-64")}>
        <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-background sticky top-0 z-30">
          <h2 className="text-lg font-semibold">
            {navItems.find((n) => n.href === location)?.name || "Student Portal"}
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-xs bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full font-medium">
              Student
            </span>
            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-emerald-600 text-white font-bold text-sm">{initials}</AvatarFallback>
            </Avatar>
          </div>
        </header>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
