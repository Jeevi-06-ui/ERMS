"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { MoveRight, Sparkles, Building2, Users, Briefcase, CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";

const fadeUpVariants = {
  hidden: { opacity: 0, y: 30, filter: "blur(12px)" },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { delay, duration: 0.9, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  }),
};

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[var(--background)] text-[var(--foreground)] overflow-hidden">
      {/* Background gradients */}
      <div className="absolute inset-x-0 top-0 h-[58rem] bg-[radial-gradient(circle_at_top,rgba(0,0,0,0.9)_0%,transparent_38%),radial-gradient(circle_at_15%_22%,rgba(74,141,255,0.14),transparent_28%),radial-gradient(circle_at_85%_18%,rgba(200,183,255,0.16),transparent_25%)] pointer-events-none" />
      <div className="absolute inset-x-0 top-0 h-[58rem] opacity-[0.04] [background-image:linear-gradient(rgba(255,255,255,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.2)_1px,transparent_1px)] [background-size:62px_62px] pointer-events-none" />

      <header className="px-8 py-6 relative z-10 flex items-center justify-between max-w-7xl mx-auto w-full">
        <h1 className="text-2xl font-bold tracking-tighter text-holo-glow font-display flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[linear-gradient(135deg,var(--accent),var(--accent-2))] flex items-center justify-center shadow-[0_0_20px_rgba(74,141,255,0.4)]">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          Jeevix ERMS
        </h1>
        <nav className="hidden md:flex gap-8 items-center font-medium text-sm">
          <Link href="#features" className="text-[var(--muted)] hover:text-white transition-colors">Features</Link>
          <Link href="#solutions" className="text-[var(--muted)] hover:text-white transition-colors">Solutions</Link>
          <Link href="#pricing" className="text-[var(--muted)] hover:text-white transition-colors">Pricing</Link>
          <Link href="/login">
            <Button className="rounded-full bg-[var(--foreground)] text-[var(--background)] hover:bg-white/90 px-6">
              Sign In
            </Button>
          </Link>
        </nav>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 pt-24 pb-32 relative z-10">
        <div className="max-w-5xl mx-auto w-full flex flex-col items-center">
          
          <motion.div variants={fadeUpVariants} initial="hidden" animate="visible" custom={0}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-[rgba(74,141,255,0.08)] shadow-[0_8px_20px_rgba(74,141,255,0.06)] mb-8">
              <Sparkles className="w-4 h-4 text-[var(--accent)]" />
              <span className="text-sm font-semibold text-[var(--accent)] tracking-wide">THE COMPLETE SAAS HR PLATFORM</span>
            </div>
          </motion.div>

          <motion.h2 
            variants={fadeUpVariants} initial="hidden" animate="visible" custom={0.1}
            className="text-[clamp(3rem,6vw,5.5rem)] font-extrabold mb-6 tracking-tighter font-display leading-[1.05] text-holo-glow"
          >
            Engineering Resource <br/> 
            <span className="bg-gradient-to-r from-[var(--accent)] to-[var(--accent-2)] bg-clip-text text-transparent">Management</span>
          </motion.h2>

          <motion.p 
            variants={fadeUpVariants} initial="hidden" animate="visible" custom={0.2}
            className="text-xl md:text-2xl text-[var(--muted)] max-w-3xl mb-12 leading-relaxed"
          >
            The all-in-one SaaS platform for managing your interns, employees, projects, and complete HR operations with AI-powered analytics.
          </motion.p>

          <motion.div 
            variants={fadeUpVariants} initial="hidden" animate="visible" custom={0.3}
            className="flex flex-col sm:flex-row gap-5"
          >
            <Link href="/login">
              <Button size="lg" className="rounded-full bg-[linear-gradient(135deg,var(--accent),#6b4ce6)] hover:opacity-90 text-white shadow-[0_0_30px_rgba(74,141,255,0.4)] px-8 py-6 text-lg group w-full sm:w-auto transition-all">
                Access Dashboard
                <MoveRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="rounded-full border-white/15 bg-white/5 hover:bg-white/10 px-8 py-6 text-lg w-full sm:w-auto transition-all backdrop-blur-md">
                Book a Demo
              </Button>
            </Link>
          </motion.div>

          {/* Quick Stats Grid */}
          <motion.div 
            variants={fadeUpVariants} initial="hidden" animate="visible" custom={0.4}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl mt-24"
          >
            {[
              { icon: Users, label: "User Management", desc: "HR, Mentors, Employees, Interns" },
              { icon: Briefcase, label: "Project Tracking", desc: "Tasks, Reports, and Progress" },
              { icon: CalendarClock, label: "Smart Attendance", desc: "Manual, GPS, and Face Recognition" }
            ].map((feature, i) => (
              <div key={i} className="glass rounded-[2rem] p-8 text-left card-sheen group relative overflow-hidden">
                <div className="w-12 h-12 rounded-2xl bg-[rgba(74,141,255,0.1)] flex items-center justify-center mb-6 border border-[rgba(74,141,255,0.2)]">
                  <feature.icon className="w-6 h-6 text-[var(--accent)]" />
                </div>
                <h3 className="font-display text-xl font-bold mb-2">{feature.label}</h3>
                <p className="text-[var(--muted)] text-sm leading-relaxed">{feature.desc}</p>
                
                {/* Hover gradient effect */}
                <div className="absolute inset-0 bg-gradient-to-tr from-[rgba(74,141,255,0.05)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              </div>
            ))}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
