import { useState } from "react";
import { Link, useLocation, useRouter } from "wouter";
import {
  LayoutDashboard, Users, GraduationCap, ClipboardCheck, Calendar,
  FileText, Bell, BookOpen, Settings, LogOut, ChevronLeft, User,
  Activity, Shield, Megaphone,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useAuth, canAccess } from "@/lib/auth-context";
import { Redirect } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

const navItems = [
  { name: "Dashboard",     href: "/admin/dashboard",     icon: LayoutDashboard },
  { name: "Students",      href: "/admin/students",       icon: GraduationCap },
  { name: "Faculty",       href: "/admin/faculty",        icon: Users },
  { name: "Attendance",    href: "/admin/attendance",     icon: ClipboardCheck },
  { name: "Leave Requests",href: "/admin/leave",          icon: Calendar },
  { name: "Bonafide",      href: "/admin/bonafide",       icon: Shield },
  { name: "Marks / Results",href: "/admin/marks",         icon: FileText },
  { name: "Subjects & Classes", href: "/admin/subjects",  icon: BookOpen },
  { name: "Notices",       href: "/admin/notices",        icon: Megaphone },
  { name: "Activity Logs", href: "/admin/activity-logs",  icon: Activity },
];

interface AdminLayoutProps { children: React.ReactNode }

export function AdminLayout({ children }: AdminLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [location, navigate] = useLocation();
  const { user, role, isLoading, signOut } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="space-y-4 w-72">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-6 w-1/2" />
        </div>
      </div>
    );
  }

  if (!user) return <Redirect to="/admin/login" />;
  if (!canAccess(role, location)) return <Redirect to="/admin/dashboard" />;

  const displayName = user?.name || user?.displayName || user?.email || "Admin";
  const initials = displayName.slice(0, 2).toUpperCase();

  const handleLogout = async () => {
    await signOut();
    navigate("/admin/login");
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className={cn(
        "fixed left-0 top-0 z-40 h-screen bg-slate-900 border-r border-slate-800 transition-all duration-300",
        collapsed ? "w-20" : "w-64"
      )}>
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-16 items-center border-b border-slate-800 px-4 gap-3">
            <div className="rounded-xl bg-violet-600 p-2 shrink-0">
              <Shield className="h-5 w-5 text-white" />
            </div>
            {!collapsed && (
              <div>
                <p className="text-white font-bold text-sm">EduERP</p>
                <p className="text-violet-400 text-xs">HOD Panel</p>
              </div>
            )}
            <button onClick={() => setCollapsed(!collapsed)} className="ml-auto text-slate-400 hover:text-white">
              <ChevronLeft className={cn("h-5 w-5 transition-transform", collapsed && "rotate-180")} />
            </button>
          </div>

          {/* Nav */}
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const active = location === item.href;
              return (
                <Link key={item.href} href={item.href}>
                  <div className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium cursor-pointer transition-all",
                    active
                      ? "bg-violet-600 text-white shadow-lg shadow-violet-900/50"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  )}>
                    <item.icon className="h-5 w-5 shrink-0" />
                    {!collapsed && <span>{item.name}</span>}
                  </div>
                </Link>
              );
            })}
            <Separator className="bg-slate-800 my-2" />
            <Link href="/admin/notices">
              <div className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium cursor-pointer transition-all",
                location === "/admin/notices"
                  ? "bg-violet-600 text-white"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              )}>
                <Bell className="h-5 w-5 shrink-0" />
                {!collapsed && <span>Settings</span>}
              </div>
            </Link>
          </nav>

          {/* User */}
          <div className="border-t border-slate-800 p-3">
            {!collapsed && (
              <div className="flex items-center gap-3 mb-3 p-2 rounded-xl bg-slate-800">
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="bg-violet-600 text-white font-bold text-sm">{initials}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-semibold truncate">{displayName}</p>
                  <p className="text-violet-400 text-xs capitalize">{role}</p>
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

      {/* Main */}
      <div className={cn("flex-1 transition-all duration-300", collapsed ? "pl-20" : "pl-64")}>
        {/* Top bar */}
        <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-background sticky top-0 z-30">
          <h2 className="text-lg font-semibold capitalize">
            {navItems.find((n) => n.href === location)?.name || "Admin Panel"}
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-xs bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 px-2 py-0.5 rounded-full font-medium capitalize">
              {role}
            </span>
            <Avatar className="h-9 w-9 cursor-pointer">
              <AvatarFallback className="bg-violet-600 text-white font-bold text-sm">{initials}</AvatarFallback>
            </Avatar>
          </div>
        </header>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
