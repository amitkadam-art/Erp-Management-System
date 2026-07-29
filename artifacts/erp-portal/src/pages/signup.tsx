import { useState } from "react";
import { motion } from "framer-motion";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../firebase";
import { createUserProfile } from "../lib/firestore";
import { Link, useLocation } from "wouter";
import { GraduationCap, Mail, Lock, User, Eye, EyeOff, AlertCircle, Shield, Users } from "lucide-react";
import { UserRole } from "@/lib/auth-context";

interface RoleOptionCard {
  id: UserRole;
  label: string;
  description: string;
  icon: React.ReactNode;
}

const roleOptions: RoleOptionCard[] = [
  {
    id: "admin",
    label: "Admin / Staff",
    description: "Full system administration access",
    icon: <Shield className="h-5 w-5 text-violet-400" />,
  },
  {
    id: "faculty",
    label: "Faculty",
    description: "Manage classes, attendance & grades",
    icon: <Users className="h-5 w-5 text-amber-400" />,
  },
  {
    id: "student",
    label: "Student",
    description: "View records, attendance & fees",
    icon: <GraduationCap className="h-5 w-5 text-emerald-400" />,
  },
];

export default function SignupPage() {
  const [, navigate] = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<UserRole>("student");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      let uid: string;
      try {
        const res = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(res.user, { displayName: name });
        uid = res.user.uid;
      } catch (authErr: any) {
        if (authErr?.code === "auth/email-already-in-use") {
          // Account was created in Auth on previous attempt — sign in and continue to save profile
          const signInRes = await signInWithEmailAndPassword(auth, email, password);
          if (name && signInRes.user) {
            await updateProfile(signInRes.user, { displayName: name });
          }
          uid = signInRes.user.uid;
        } else {
          throw authErr;
        }
      }
      
      // Save profile to Firestore (catch permission errors if rules are still being published)
      try {
        await createUserProfile(uid, {
          name,
          email,
          role,
        });
      } catch (firestoreErr) {
        console.warn("Firestore profile save warning:", firestoreErr);
      }

      if (role === "student" || role === "faculty") {
        navigate("/attendance");
      } else {
        navigate("/dashboard");
      }
    } catch (err: any) {
      console.error("Signup error:", err);
      const code = err?.code ?? "";
      if (code === "auth/operation-not-allowed") {
        setError("Firebase Email/Password Authentication is not enabled yet. Please enable Email/Password in Firebase Console under Authentication > Sign-in method.");
      } else if (code === "auth/email-already-in-use") {
        setError("An account with this email already exists.");
      } else if (code === "auth/weak-password") {
        setError("Password should be at least 6 characters long.");
      } else if (code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (code === "auth/invalid-api-key" || code === "auth/api-key-not-valid") {
        setError("Invalid Firebase API Key in .env. Please check your config.");
      } else if (err?.message?.includes("permission-denied") || err?.code === "permission-denied") {
        setError("Account created in Auth, but Firestore write failed. Please create Cloud Firestore database in Test Mode in Firebase Console.");
      } else {
        setError(err?.message || "Account creation failed. Please check your Firebase settings.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
      </div>

      <div className="relative w-full max-w-lg">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-slate-900/80 border border-white/10 rounded-2xl shadow-2xl backdrop-blur-xl p-8"
        >
          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 mb-3 shadow-lg">
              <GraduationCap className="h-7 w-7 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Create Account</h1>
            <p className="text-slate-400 text-sm mt-1">Get started with EduERP Management System</p>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mb-5 flex items-start gap-2 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-4 py-3 text-sm"
            >
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role selection */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Select Your Role</label>
              <div className="grid grid-cols-3 gap-2">
                {roleOptions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRole(item.id)}
                    className={`flex flex-col items-center text-center p-3 rounded-xl border transition-all ${
                      role === item.id
                        ? "bg-violet-600/20 border-violet-500 text-white"
                        : "bg-slate-800/50 border-slate-700/60 text-slate-400 hover:border-slate-600 hover:text-slate-200"
                    }`}
                  >
                    <div className="mb-1">{item.icon}</div>
                    <span className="text-xs font-semibold">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2 pl-10 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@institution.edu"
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2 pl-10 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2 pl-10 pr-10 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold rounded-xl py-2.5 text-sm transition-all shadow-lg hover:shadow-violet-500/25 disabled:opacity-60"
            >
              {isLoading ? "Creating Account…" : "Create Account"}
            </button>
          </form>

          <div className="mt-5 text-center text-sm text-slate-400">
            Already have an account?{" "}
            <Link href="/login">
              <span className="text-violet-400 hover:text-violet-300 font-medium underline underline-offset-2 cursor-pointer">
                Sign In
              </span>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
