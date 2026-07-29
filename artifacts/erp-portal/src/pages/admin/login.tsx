import { useState } from "react";
import { motion } from "framer-motion";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../../firebase";
import { createUserProfile } from "../../lib/firestore";
import { Link, useLocation } from "wouter";
import { Shield, Mail, Lock, Eye, EyeOff, AlertCircle, GraduationCap } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Redirect } from "wouter";

export default function AdminLoginPage() {
  const [, navigate] = useLocation();
  const { user, role } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (user && (role === "admin" || role === "principal" || role === "hod")) {
    return <Redirect to="/admin/dashboard" />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/admin/dashboard");
    } catch (err: any) {
      const code = err?.code ?? "";
      if (code === "auth/user-not-found" || code === "auth/wrong-password" || code === "auth/invalid-credential") {
        setError("Invalid email or password.");
      } else if (code === "auth/too-many-requests") {
        setError("Too many attempts. Please wait and try again.");
      } else {
        setError("Login failed. Please check your credentials.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemo = async () => {
    setError(null);
    setIsLoading(true);
    try {
      const demoEmail = "hod@eduerp.demo";
      try {
        await signInWithEmailAndPassword(auth, demoEmail, "demoPassword123");
      } catch (e: any) {
        if (e?.code === "auth/user-not-found" || e?.code === "auth/invalid-credential") {
          const res = await createUserWithEmailAndPassword(auth, demoEmail, "demoPassword123");
          await updateProfile(res.user, { displayName: "Demo HOD" });
          await createUserProfile(res.user.uid, { name: "Demo HOD", email: demoEmail, role: "hod" });
        } else throw e;
      }
      navigate("/admin/dashboard");
    } catch (err: any) {
      setError(err.message || "Demo login failed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-violet-950 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
      </div>

      <div className="relative w-full max-w-md">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
          className="bg-slate-900/80 border border-violet-500/20 rounded-2xl shadow-2xl backdrop-blur-xl p-8">

          <div className="text-center mb-8">
            <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={{ delay: 0.1 }}
              className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 mb-4 shadow-lg shadow-violet-900/50">
              <Shield className="h-8 w-8 text-white" />
            </motion.div>
            <h1 className="text-2xl font-bold text-white">HOD / Admin Portal</h1>
            <p className="text-slate-400 text-sm mt-1">Department Administration Panel</p>
          </div>

          {error && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="mb-5 flex items-start gap-2 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-4 py-3 text-sm">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@institution.edu"
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 pl-10 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-colors" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 pl-10 pr-10 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-colors" />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={isLoading}
              className="w-full bg-gradient-to-r from-violet-600 to-indigo-700 hover:from-violet-500 hover:to-indigo-600 text-white font-semibold rounded-xl py-2.5 text-sm transition-all duration-200 hover:shadow-lg hover:shadow-violet-900/50 disabled:opacity-60">
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in…
                </span>
              ) : "Sign In as Admin"}
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-slate-800">
            <button onClick={handleDemo} disabled={isLoading}
              className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-xl py-2.5 text-sm transition-all border border-slate-700 hover:border-violet-500/50">
              🎭 Use Demo HOD Account
            </button>
          </div>

          <div className="mt-4 flex justify-center gap-4 text-xs text-slate-500">
            <Link href="/faculty/login"><span className="hover:text-amber-400 cursor-pointer">Faculty Login →</span></Link>
            <span>|</span>
            <Link href="/student/login"><span className="hover:text-emerald-400 cursor-pointer">Student Login →</span></Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
