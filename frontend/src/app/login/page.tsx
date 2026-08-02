"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Building2, Mail } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { AnimatedBackground } from "@/components/AnimatedBackground";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleResetPassword = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email address first to reset your password.");
      return;
    }
    
    setLoading(true);
    setError("");
    try {
      await sendPasswordResetEmail(auth, email);
      setResetSent(true);
    } catch (err: any) {
      if (err.code === 'auth/user-not-found') {
        setError("No account found with this email.");
      } else {
        setError("Failed to send password reset email.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Wait for auth context to update and redirect
      router.push("/dashboard"); 
    } catch (err: any) {
      // Provide more specific error messages based on Firebase codes
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError("Invalid email or password. Please try again.");
      } else {
        setError("Failed to sign in. Please check your connection or credentials.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <AnimatedBackground />
      
      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center"
        >
          <div className="w-12 h-12 rounded-xl bg-[linear-gradient(135deg,var(--accent),var(--accent-2))] flex items-center justify-center shadow-[0_0_20px_rgba(74,141,255,0.4)]">
            <Building2 className="w-6 h-6 text-[var(--foreground)]" />
          </div>
        </motion.div>
        
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-6 text-center text-3xl font-extrabold font-display tracking-tight text-holo-glow"
        >
          Sign in to your account
        </motion.h2>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10"
      >
        <div className="glass-strong py-8 px-4 shadow-[0_20px_60px_rgba(0,0,0,0.5)] sm:rounded-[2rem] sm:px-10 card-glow border border-[var(--glass-border)]">
          
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/50 text-red-400 text-sm text-center">
              {error}
            </div>
          )}

          {resetSent && (
            <div className="mb-4 p-3 rounded-lg bg-green-500/10 border border-green-500/50 text-green-400 text-sm text-center">
              Password reset link sent to your email.
            </div>
          )}

          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[var(--muted)]">
                Email address
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="appearance-none block w-full px-4 py-3 border border-[var(--glass-border)] rounded-xl shadow-sm bg-[var(--glass-bg)] placeholder-[var(--muted)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent transition-all"
                  placeholder="name@company.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[var(--muted)]">
                Password
              </label>
              <div className="mt-1">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-4 py-3 border border-[var(--glass-border)] rounded-xl shadow-sm bg-[var(--glass-bg)] placeholder-[var(--muted)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-[var(--accent)] focus:ring-[var(--accent)] border-[var(--glass-border)] rounded bg-[var(--glass-bg)]"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-[var(--muted)]">
                  Remember me
                </label>
              </div>

              <div className="text-sm">
                <button 
                  type="button"
                  onClick={handleResetPassword}
                  className="font-medium text-[var(--accent)] hover:text-[var(--accent-soft)] transition-colors bg-transparent border-none cursor-pointer p-0"
                >
                  Forgot your password?
                </button>
              </div>
            </div>

            <div>
              <Button 
                type="submit" 
                disabled={loading}
                className="w-full flex justify-center py-6 px-4 border border-transparent rounded-xl shadow-sm text-md font-medium text-[var(--foreground)] bg-[linear-gradient(135deg,var(--accent),#6b4ce6)] hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--background)] focus:ring-[var(--accent)] transition-all disabled:opacity-50"
              >
                {loading ? "Signing in..." : "Sign in"}
              </Button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[var(--glass-border)]" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-[var(--surface)] text-[var(--muted)]">
                  Or continue with
                </span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div>
                <Button variant="outline" className="w-full flex justify-center py-5 border-[var(--glass-border)] bg-[var(--surface-hover)] hover:bg-[var(--surface-hover)] transition-all rounded-xl">
                  <Mail className="h-5 w-5 text-[var(--foreground)]" />
                </Button>
              </div>
              <div>
                <Button variant="outline" className="w-full flex justify-center py-5 border-[var(--glass-border)] bg-[var(--surface-hover)] hover:bg-[var(--surface-hover)] transition-all rounded-xl">
                  <FaGithub className="h-5 w-5 text-[var(--foreground)]" />
                </Button>
              </div>
            </div>
          </div>
          
          <div className="mt-8 text-center">
            <Link href="/" className="text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground)] transition-colors flex items-center justify-center gap-1">
              &larr; Back to home
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
