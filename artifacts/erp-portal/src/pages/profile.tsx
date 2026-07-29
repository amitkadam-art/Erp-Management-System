import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { updateUserProfile } from "@/lib/firestore";
import { useAuth } from "@/lib/auth-context";
import { ProtectedLayout } from "@/components/protected-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { User, Mail, Phone, MapPin, Briefcase } from "lucide-react";
import { toast } from "sonner";

export default function Profile() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    designation: "",
  });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || user.displayName || "",
        phone: user.phone || "",
        address: user.address || "",
        designation: user.designation || "",
      });
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.uid) return;
    try {
      await updateUserProfile(user.uid, form);
      toast.success("Profile updated successfully");
    } catch {
      toast.error("Failed to update profile");
    }
  };

  const displayName = user?.name || user?.displayName || user?.email || "User";
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <ProtectedLayout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 max-w-4xl mx-auto">
        <div>
          <h1 className="text-3xl font-bold">User Profile</h1>
          <p className="text-muted-foreground">Manage your personal information</p>
        </div>

        {/* Profile Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-2xl">{displayName}</CardTitle>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary" className="capitalize">
                    {user?.role || "User"}
                  </Badge>
                  <span className="text-sm text-muted-foreground">{user?.email}</span>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4 pt-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium flex items-center gap-1.5 mb-1">
                    <User className="h-4 w-4 text-muted-foreground" /> Full Name
                  </label>
                  <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm font-medium flex items-center gap-1.5 mb-1">
                    <Mail className="h-4 w-4 text-muted-foreground" /> Email (Read-only)
                  </label>
                  <Input value={user?.email || ""} disabled className="bg-muted" />
                </div>
                <div>
                  <label className="text-sm font-medium flex items-center gap-1.5 mb-1">
                    <Phone className="h-4 w-4 text-muted-foreground" /> Phone Number
                  </label>
                  <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 (555) 000-0000" />
                </div>
                <div>
                  <label className="text-sm font-medium flex items-center gap-1.5 mb-1">
                    <Briefcase className="h-4 w-4 text-muted-foreground" /> Designation
                  </label>
                  <Input value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} placeholder="Professor / Administrator" />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium flex items-center gap-1.5 mb-1">
                  <MapPin className="h-4 w-4 text-muted-foreground" /> Address
                </label>
                <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="123 Campus Way, Education City" />
              </div>

              <div className="pt-2">
                <Button type="submit">Save Changes</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </ProtectedLayout>
  );
}
