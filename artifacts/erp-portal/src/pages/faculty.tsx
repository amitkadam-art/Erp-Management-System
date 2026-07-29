import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getAllUsers, getDepartments } from "@/lib/firestore";
import { ProtectedLayout } from "@/components/protected-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Users } from "lucide-react";

export default function Faculty() {
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [facultyMembers, setFacultyMembers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const users = await getAllUsers();
        const facultyOnly = users.filter((u: any) => u.role === "faculty" || u.role === "hod" || u.role === "staff");
        setFacultyMembers(facultyOnly);
      } catch {
        setFacultyMembers([]);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const filteredFaculty = facultyMembers.filter((f) => {
    const matchesSearch = (f.name || f.email || "").toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  return (
    <ProtectedLayout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Faculty & Staff</h1>
          <p className="text-muted-foreground">Manage academic faculty and staff members</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Faculty Directory
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search faculty by name or email…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Designation</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 4 }).map((_, j) => (
                          <TableCell key={j}><Skeleton className="h-4 w-24" /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : filteredFaculty.length > 0 ? (
                    filteredFaculty.map((f) => (
                      <TableRow key={f.id}>
                        <TableCell className="font-medium">{f.name || "N/A"}</TableCell>
                        <TableCell>{f.email}</TableCell>
                        <TableCell className="capitalize">{f.role || "Faculty"}</TableCell>
                        <TableCell>{f.designation || "Professor"}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                        No faculty members registered.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </ProtectedLayout>
  );
}
