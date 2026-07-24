import { useState } from "react";
import { Show } from "@clerk/react";
import { Redirect } from "wouter";
import { AppSidebar } from "@/components/app-sidebar";
import { AppHeader } from "@/components/app-header";
import { cn } from "@/lib/utils";

interface ProtectedLayoutProps {
  children: React.ReactNode;
}

export function ProtectedLayout({ children }: ProtectedLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <>
      <Show when="signed-out">
        <Redirect to="/" />
      </Show>
      <Show when="signed-in">
        <div className="min-h-screen bg-background">
          <AppSidebar collapsed={sidebarCollapsed} onCollapse={setSidebarCollapsed} />
          <div
            className={cn(
              "transition-all duration-300",
              sidebarCollapsed ? "lg:pl-20" : "lg:pl-72"
            )}
          >
            <AppHeader onMenuClick={() => setSidebarCollapsed(!sidebarCollapsed)} />
            <main className="p-6">{children}</main>
          </div>
        </div>
      </Show>
    </>
  );
}
