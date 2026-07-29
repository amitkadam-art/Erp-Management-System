import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signOut as firebaseSignOut } from "firebase/auth";
import { auth } from "../firebase";
import { getUserProfile } from "./firestore";

// ─────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────

export type UserRole =
  | "admin"
  | "principal"
  | "hod"
  | "faculty"
  | "staff"
  | "student"
  | "accountant"
  | "hr"
  | "parent";

interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  name?: string;
  role?: UserRole;
  phone?: string;
  address?: string;
  designation?: string;
  qualification?: string;
  classId?: string;
  department?: string;
  rollNumber?: string;
  semester?: string | number;
  photoURL?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  role: UserRole | undefined;
  isLoading: boolean;
  isAdmin: boolean;
  isFaculty: boolean;
  isStudent: boolean;
  signOut: () => Promise<void>;
}

// ─────────────────────────────────────────────────────────
// Role Permissions
// ─────────────────────────────────────────────────────────

export const ROLE_PERMISSIONS: Record<string, UserRole[]> = {
  // Legacy routes
  "/dashboard":    ["admin", "principal", "hod", "accountant", "hr"],
  "/students":     ["admin", "principal", "hod", "staff", "hr"],
  "/faculty":      ["admin", "principal", "hod", "hr"],
  "/departments":  ["admin", "principal", "hod"],
  "/courses":      ["admin", "principal", "hod", "faculty"],
  "/attendance":   ["admin", "principal", "hod", "faculty", "staff", "student"],
  "/fees":         ["admin", "principal", "accountant", "student"],
  "/leave":        ["admin", "principal", "hod", "faculty", "staff", "student"],
  "/results":      ["admin", "principal", "hod", "faculty", "student"],
  "/notifications":["admin", "principal", "hod", "faculty", "staff", "student", "accountant", "hr", "parent"],
  "/profile":      ["admin", "principal", "hod", "faculty", "staff", "student", "accountant", "hr", "parent"],
  "/settings":     ["admin", "principal", "hod", "faculty", "staff", "student", "accountant", "hr", "parent"],

  // Admin panel (/admin/*)
  "/admin/dashboard":     ["admin", "principal", "hod"],
  "/admin/students":      ["admin", "principal", "hod"],
  "/admin/faculty":       ["admin", "principal", "hod"],
  "/admin/attendance":    ["admin", "principal", "hod"],
  "/admin/leave":         ["admin", "principal", "hod"],
  "/admin/bonafide":      ["admin", "principal", "hod"],
  "/admin/marks":         ["admin", "principal", "hod"],
  "/admin/subjects":      ["admin", "principal", "hod"],
  "/admin/notices":       ["admin", "principal", "hod"],
  "/admin/activity-logs": ["admin", "principal", "hod"],

  // Faculty panel (/faculty/*)
  "/faculty/dashboard":  ["faculty", "staff", "admin", "principal", "hod"],
  "/faculty/attendance": ["faculty", "staff", "admin", "principal", "hod"],
  "/faculty/marks":      ["faculty", "staff", "admin", "principal", "hod"],
  "/faculty/leave":      ["faculty", "staff", "admin", "principal", "hod"],
  "/faculty/notices":    ["faculty", "staff", "admin", "principal", "hod"],

  // Student panel (/student/*)
  "/student/dashboard":  ["student"],
  "/student/attendance": ["student"],
  "/student/marks":      ["student"],
  "/student/leave":      ["student"],
  "/student/bonafide":   ["student"],
  "/student/notices":    ["student"],
  "/student/profile":    ["student"],
};

export const ADMIN_ROLES: UserRole[] = ["admin", "principal", "hod", "hr"];

export function canAccess(role: UserRole | undefined, path: string): boolean {
  if (!role) return true;
  const allowed = ROLE_PERMISSIONS[path];
  if (!allowed) return true; // unknown routes — allow
  return allowed.includes(role);
}

export function getDefaultRoute(role: UserRole | undefined): string {
  if (!role) return "/login";
  if (role === "student") return "/student/dashboard";
  if (role === "faculty" || role === "staff") return "/faculty/dashboard";
  if (role === "admin" || role === "principal" || role === "hod") return "/admin/dashboard";
  return "/dashboard";
}

// ─────────────────────────────────────────────────────────
// Context
// ─────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue>({
  user: null,
  role: undefined,
  isLoading: true,
  isAdmin: false,
  isFaculty: false,
  isStudent: false,
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const profile = await getUserProfile(firebaseUser.uid);
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL ?? undefined,
            ...profile,
          });
        } catch {
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
          });
        }
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await firebaseSignOut(auth);
    setUser(null);
  };

  const role = (user?.role || (user ? "admin" : undefined)) as UserRole | undefined;

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isLoading,
        isAdmin: ADMIN_ROLES.includes(role as UserRole),
        isFaculty: role === "faculty" || role === "staff",
        isStudent: role === "student",
        signOut: handleSignOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export const useRole = useAuth;
