import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getNotifications, markNotificationRead, markAllNotificationsRead } from "@/lib/firestore";
import { useAuth } from "@/lib/auth-context";
import { ProtectedLayout } from "@/components/protected-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Bell, CheckCheck, Info } from "lucide-react";
import { toast } from "sonner";

export default function Notifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    if (!user?.uid) return;
    setIsLoading(true);
    try {
      const list = await getNotifications(user.uid);
      setNotifications(list);
    } catch {
      setNotifications([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.uid]);

  const handleMarkRead = async (id: string) => {
    try {
      await markNotificationRead(id);
      loadData();
    } catch {
      toast.error("Failed to mark notification read");
    }
  };

  const handleMarkAllRead = async () => {
    if (!user?.uid) return;
    try {
      await markAllNotificationsRead(user.uid);
      toast.success("All notifications marked as read");
      loadData();
    } catch {
      toast.error("Failed to mark all as read");
    }
  };

  return (
    <ProtectedLayout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Notifications</h1>
            <p className="text-muted-foreground">Stay updated with system announcements</p>
          </div>
          <Button variant="outline" onClick={handleMarkAllRead}>
            <CheckCheck className="mr-2 h-4 w-4" />
            Mark All as Read
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Recent Notifications
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : notifications.length > 0 ? (
              <div className="space-y-3">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`flex items-start gap-4 rounded-lg border p-4 transition-colors ${
                      n.isRead ? "bg-background" : "bg-muted/40 border-primary/20"
                    }`}
                  >
                    <Info className="h-5 w-5 mt-0.5 text-blue-500 shrink-0" />
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm">{n.title || "Notification"}</h4>
                      <p className="text-sm text-muted-foreground mt-0.5">{n.message}</p>
                    </div>
                    {!n.isRead && (
                      <Button size="sm" variant="ghost" onClick={() => handleMarkRead(n.id)}>
                        Mark Read
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">No notifications.</div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </ProtectedLayout>
  );
}
