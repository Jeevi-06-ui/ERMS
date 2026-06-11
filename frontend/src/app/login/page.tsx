"use client";

import { motion } from "framer-motion";
import { Building2, Github, Mail } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[var(--background)] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(74,141,255,0.08)_0%,transparent_70%)] pointer-events-none" />
      
      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center"
        >
          <div className="w-12 h-12 rounded-xl bg-[linear-gradient(135deg,var(--accent),var(--accent-2))] flex items-center justify-center shadow-[0_0_20px_rgba(74,141,255,0.4)]">
            <Building2 className="w-6 h-6 text-white" />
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
        <div className="glass-strong py-8 px-4 shadow-[0_20px_60px_rgba(0,0,0,0.5)] sm:rounded-[2rem] sm:px-10 card-glow border border-white/10">
          <form className="space-y-6" action="#" method="POST">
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
                  className="appearance-none block w-full px-4 py-3 border border-white/10 rounded-xl shadow-sm bg-[rgba(10,16,37,0.4)] placeholder-[var(--muted)] text-white focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent transition-all"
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
                  className="appearance-none block w-full px-4 py-3 border border-white/10 rounded-xl shadow-sm bg-[rgba(10,16,37,0.4)] placeholder-[var(--muted)] text-white focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent transition-all"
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
                  className="h-4 w-4 text-[var(--accent)] focus:ring-[var(--accent)] border-white/10 rounded bg-[rgba(10,16,37,0.4)]"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-[var(--muted)]">
                  Remember me
                </label>
              </div>

              <div className="text-sm">
                <a href="#" className="font-medium text-[var(--accent)] hover:text-[var(--accent-soft)] transition-colors">
                  Forgot your password?
                </a>
              </div>
            </div>

            <div>
              <Button type="button" className="w-full flex justify-center py-6 px-4 border border-transparent rounded-xl shadow-sm text-md font-medium text-white bg-[linear-gradient(135deg,var(--accent),#6b4ce6)] hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--background)] focus:ring-[var(--accent)] transition-all">
                Sign in
              </Button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-[var(--surface-strong)] text-[var(--muted)]">
                  Or continue with
                </span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div>
                <Button variant="outline" className="w-full flex justify-center py-5 border-white/10 bg-white/5 hover:bg-white/10 transition-all rounded-xl">
                  <Mail className="h-5 w-5 text-white" />
                </Button>
              </div>
              <div>
                <Button variant="outline" className="w-full flex justify-center py-5 border-white/10 bg-white/5 hover:bg-white/10 transition-all rounded-xl">
                  <Github className="h-5 w-5 text-white" />
                </Button>
              </div>
            </div>
          </div>
          
          <div className="mt-8 text-center">
            <Link href="/" className="text-sm font-medium text-[var(--muted)] hover:text-white transition-colors flex items-center justify-center gap-1">
              &larr; Back to home
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
