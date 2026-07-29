import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Building2,
  BookOpen,
  ClipboardCheck,
  DollarSign,
  Calendar,
  FileText,
  Bell,
  Settings,
  LogOut,
  ChevronLeft,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useAuth, canAccess } from "@/lib/auth-context";

const basePath = import.meta.env.BASE_URL ? import.meta.env.BASE_URL.replace(/\/$/, "") : "";

interface AppSidebarProps {
  collapsed: boolean;
  onCollapse: (collapsed: boolean) => void;
}

const navigation = [
  { name: "Dashboard",     href: "/dashboard",    icon: LayoutDashboard },
  { name: "Students",      href: "/students",     icon: GraduationCap },
  { name: "Faculty",       href: "/faculty",      icon: Users },
  { name: "Departments",   href: "/departments",  icon: Building2 },
  { name: "Courses",       href: "/courses",      icon: BookOpen },
  { name: "Attendance",    href: "/attendance",   icon: ClipboardCheck },
  { name: "Fees",          href: "/fees",         icon: DollarSign },
  { name: "Leave Requests",href: "/leave",        icon: Calendar },
  { name: "Results",       href: "/results",      icon: FileText },
  { name: "Notifications", href: "/notifications",icon: Bell },
];

export function AppSidebar({ collapsed, onCollapse }: AppSidebarProps) {
  const [location, navigate] = useLocation();
  const { user, role, signOut } = useAuth();

  const filteredNav = navigation.filter((item) => canAccess(role, item.href));

  const roleBadgeColor: Record<string, string> = {
    admin:      "bg-violet-500/20 text-violet-300 border-violet-500/30",
    principal:  "bg-violet-500/20 text-violet-300 border-violet-500/30",
    hod:        "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
    faculty:    "bg-amber-500/20 text-amber-300 border-amber-500/30",
    staff:      "bg-amber-500/20 text-amber-300 border-amber-500/30",
    student:    "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    accountant: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    hr:         "bg-pink-500/20 text-pink-300 border-pink-500/30",
    parent:     "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
  };

  const displayName = user?.name || user?.displayName || user?.email || "User";
  const initials = displayName.slice(0, 2).toUpperCase();

  const handleLogout = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen border-r border-sidebar-border bg-sidebar transition-all duration-300",
        collapsed ? "w-20" : "w-72"
      )}
    >
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-16 items-center border-b border-sidebar-border px-6">
          <Link href="/dashboard" className="flex items-center gap-3">
            <img src={`${basePath}/logo.svg`} alt="EduERP" className="h-8 w-8" />
            {!collapsed && (
              <span className="text-xl font-bold text-sidebar-foreground">
                EduERP
              </span>
            )}
          </Link>
          <button
            onClick={() => onCollapse(!collapsed)}
            className="ml-auto rounded-lg p-2 hover:bg-sidebar-accent lg:hidden"
          >
            <ChevronLeft className={cn("h-5 w-5 transition-transform", collapsed && "rotate-180")} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {filteredNav.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.name} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer",
                    isActive
                      ? "bg-sidebar-primary text-sidebar-primary-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  )}
                >
                  <item.icon className="h-5 w-5 shrink-0" />
                  {!collapsed && <span>{item.name}</span>}
                </div>
              </Link>
            );
          })}

          <Separator className="my-4" />

          <Link href="/profile">
            <div
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer",
                location === "/profile"
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <User className="h-5 w-5 shrink-0" />
              {!collapsed && <span>Profile</span>}
            </div>
          </Link>

          <Link href="/settings">
            <div
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer",
                location === "/settings"
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <Settings className="h-5 w-5 shrink-0" />
              {!collapsed && <span>Settings</span>}
            </div>
          </Link>
        </nav>

        {/* User section */}
        <div className="border-t border-sidebar-border p-4">
          {!collapsed ? (
            <div className="mb-3 flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 overflow-hidden">
                <p className="truncate text-sm font-semibold text-sidebar-foreground">
                  {displayName}
                </p>
                {role && (
                  <span className={`inline-block mt-0.5 rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize ${roleBadgeColor[role] ?? "bg-muted text-muted-foreground"}`}>
                    {role}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="mb-3 flex justify-center">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </div>
          )}
          <Button
            variant="outline"
            size={collapsed ? "icon" : "default"}
            className="w-full text-destructive hover:bg-destructive/10"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            {!collapsed && <span className="ml-2">Log out</span>}
          </Button>
        </div>
      </div>
    </aside>
  );
}
