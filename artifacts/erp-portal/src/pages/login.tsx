import { useState } from "react";
import { motion } from "framer-motion";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../firebase";
import { createUserProfile } from "../lib/firestore";
import { UserRole } from "@/lib/auth-context";
import { Link, useLocation } from "wouter";
import { GraduationCap, Mail, Lock, Eye, EyeOff, AlertCircle, Shield, Users } from "lucide-react";

export default function LoginPage() {
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Redirect is handled by AuthProvider + ProtectedLayout
      navigate("/dashboard");
    } catch (err: any) {
      const code = err?.code ?? "";
      if (code === "auth/user-not-found" || code === "auth/wrong-password" || code === "auth/invalid-credential") {
        setError("Invalid email or password. Please try again.");
      } else if (code === "auth/too-many-requests") {
        setError("Too many failed attempts. Please wait a moment and try again.");
      } else if (code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else {
        setError("Login failed. Please check your credentials.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string, demoRole: UserRole, demoName: string) => {
    setError(null);
    setIsLoading(true);
    const demoPassword = "demoPassword123";

    try {
      let userUid: string;
      try {
        const res = await signInWithEmailAndPassword(auth, demoEmail, demoPassword);
        userUid = res.user.uid;
      } catch (err: any) {
        if (
          err?.code === "auth/user-not-found" ||
          err?.code === "auth/invalid-credential"
        ) {
          const res = await createUserWithEmailAndPassword(auth, demoEmail, demoPassword);
          await updateProfile(res.user, { displayName: demoName });
          userUid = res.user.uid;
          await createUserProfile(userUid, {
            name: demoName,
            email: demoEmail,
            role: demoRole,
          });
        } else {
          throw err;
        }
      }
      navigate(demoRole === "student" ? "/attendance" : "/dashboard");
    } catch (err: any) {
      console.error("Demo login error:", err);
      setError(err?.message || "Failed to log in with demo account.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-slate-800/30 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-slate-900/80 border border-white/10 rounded-2xl shadow-2xl backdrop-blur-xl p-8"
        >
          {/* Logo */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 mb-4 shadow-lg"
            >
              <GraduationCap className="h-8 w-8 text-white" />
            </motion.div>
            <h1 className="text-3xl font-bold text-white">Welcome Back</h1>
            <p className="text-slate-400 text-sm mt-1">Sign in to EduERP Management System</p>
          </div>

          {/* Error Banner */}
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

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@institution.edu"
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 pl-10 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-colors"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 pl-10 pr-10 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold rounded-xl py-2.5 text-sm transition-all duration-200 hover:shadow-lg hover:shadow-violet-500/25 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in…
                </span>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Quick Demo Accounts */}
          <div className="mt-6 pt-6 border-t border-slate-800">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 text-center mb-3">
              Quick Testing Accounts
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleDemoLogin("admin@eduerp.demo", "admin", "Demo Administrator")}
                disabled={isLoading}
                className="flex flex-col items-center justify-center p-2.5 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-violet-500/50 rounded-xl transition-all group text-center"
              >
                <Shield className="h-4 w-4 text-violet-400 mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-medium text-slate-200">Admin</span>
                <span className="text-[10px] text-slate-500">Full Access</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin("faculty@eduerp.demo", "faculty", "Demo Faculty")}
                disabled={isLoading}
                className="flex flex-col items-center justify-center p-2.5 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-amber-500/50 rounded-xl transition-all group text-center"
              >
                <Users className="h-4 w-4 text-amber-400 mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-medium text-slate-200">Faculty</span>
                <span className="text-[10px] text-slate-500">Teacher</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin("student@eduerp.demo", "student", "Demo Student")}
                disabled={isLoading}
                className="flex flex-col items-center justify-center p-2.5 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-emerald-500/50 rounded-xl transition-all group text-center"
              >
                <GraduationCap className="h-4 w-4 text-emerald-400 mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-medium text-slate-200">Student</span>
                <span className="text-[10px] text-slate-500">Student</span>
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-6 text-center text-sm text-slate-400">
            Don't have an account?{" "}
            <Link href="/signup">
              <span className="text-violet-400 hover:text-violet-300 font-medium underline underline-offset-2 cursor-pointer transition-colors">
                Create account
              </span>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

