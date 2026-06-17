"use client";

import Link from "next/link";
import { Building2, CheckCircle2, FileText, Users, Briefcase, LineChart, ChevronRight } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[var(--background)] text-[var(--foreground)] font-sans">
      
      {/* Header (Google Workspace Style) */}
      <header className="sticky top-0 z-50 bg-[var(--surface)] border-b border-[var(--border)] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-2xl font-medium tracking-tight text-[var(--foreground)] flex items-center gap-2">
            <Building2 className="w-7 h-7 text-[var(--accent)]" />
            <span className="font-bold">Jeevix</span>
          </Link>
          <nav className="hidden md:flex gap-6 items-center font-medium text-sm text-[var(--muted)]">
            <Link href="#features" className="hover:text-[var(--accent)] transition-colors">Features</Link>
            <Link href="#internships" className="hover:text-[var(--accent)] transition-colors">Internship Programs</Link>
            <Link href="#pricing" className="hover:text-[var(--accent)] transition-colors">Pricing</Link>
            <Link href="#careers" className="hover:text-[var(--accent)] transition-colors">Careers</Link>
          </nav>
        </div>
        <div className="flex gap-4 items-center">
          <Link href="/login" className="text-sm font-medium text-[var(--accent)] hover:bg-[var(--surface-hover)] px-4 py-2 rounded-md transition-colors">
            Sign In
          </Link>
          <Link href="#contact" className="text-sm font-medium bg-[var(--accent)] text-white px-5 py-2.5 rounded hover:bg-[var(--accent-soft)] transition-colors shadow-sm">
            Contact Sales
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {/* Hero Section */}
        <section className="px-6 py-24 md:py-32 max-w-6xl mx-auto w-full text-center md:text-left flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 space-y-6">
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight leading-[1.1] text-[var(--foreground)]">
              The official workspace for <span className="text-[var(--accent)]">modern enterprises</span>
            </h1>
            <p className="text-lg md:text-xl text-[var(--muted)] max-w-2xl leading-relaxed">
              Jeevix ERMS is a complete platform to manage employees, run internship programs, track attendance, and automate your entire HR workflow.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link href="/login" className="bg-[var(--accent)] text-white px-8 py-3 rounded hover:bg-[var(--accent-soft)] transition-colors font-medium text-base shadow-sm inline-flex justify-center items-center gap-2">
                Go to Workspace <ChevronRight className="w-4 h-4" />
              </Link>
              <Link href="#features" className="bg-[var(--surface)] text-[var(--accent)] border border-[var(--border)] px-8 py-3 rounded hover:bg-[var(--surface-hover)] transition-colors font-medium text-base inline-flex justify-center items-center">
                Explore Features
              </Link>
            </div>
          </div>
          <div className="flex-1 w-full bg-[var(--surface)] border border-[var(--border)] rounded-lg shadow-sm p-4 hidden md:block">
            {/* Mock UI Graphic */}
            <div className="w-full h-80 bg-[var(--background)] rounded flex flex-col p-4 border border-[var(--border)]">
              <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3 mb-3">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex gap-4 flex-1">
                <div className="w-1/4 h-full bg-[var(--surface)] rounded border border-[var(--border)] p-2 space-y-2">
                  <div className="h-4 bg-[var(--background)] rounded w-3/4"></div>
                  <div className="h-4 bg-[var(--background)] rounded w-1/2"></div>
                  <div className="h-4 bg-[var(--background)] rounded w-full"></div>
                </div>
                <div className="w-3/4 h-full bg-[var(--surface)] rounded border border-[var(--border)] p-4">
                  <div className="h-8 bg-[var(--accent-2-soft)] rounded w-1/3 mb-4"></div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="h-20 bg-[var(--background)] rounded border border-[var(--border)]"></div>
                    <div className="h-20 bg-[var(--background)] rounded border border-[var(--border)]"></div>
                    <div className="h-20 bg-[var(--background)] rounded border border-[var(--border)]"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="bg-[var(--surface)] border-y border-[var(--border)] py-24">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-[var(--foreground)] mb-4">Everything your company needs</h2>
              <p className="text-[var(--muted)] max-w-2xl mx-auto">A unified suite of tools designed to handle every aspect of your daily corporate operations securely and efficiently.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                { icon: Users, title: "Employee Management", desc: "Maintain full profiles, department assignments, and skill tracking." },
                { icon: Briefcase, title: "Project Tracking", desc: "Assign tasks, track milestones, and monitor overall progress." },
                { icon: CheckCircle2, title: "Smart Attendance", desc: "Daily check-ins, check-outs, and automated work hour calculations." },
                { icon: FileText, title: "Document Storage", desc: "Securely generate and store offer letters, ID proofs, and certificates." },
                { icon: LineChart, title: "KPI & Analytics", desc: "Data-driven insights into system health and departmental performance." },
                { icon: Building2, title: "Leave Workflow", desc: "Multi-level leave approval flows for casual, sick, and vacation days." }
              ].map((feature, i) => (
                <div key={i} className="bg-[var(--background)] p-8 rounded-lg border border-[var(--border)] hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded bg-[var(--accent-2-soft)] flex items-center justify-center mb-6">
                    <feature.icon className="w-6 h-6 text-[var(--accent)]" />
                  </div>
                  <h3 className="text-xl font-bold text-[var(--foreground)] mb-2">{feature.title}</h3>
                  <p className="text-[var(--muted)] leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Internship Programs Section */}
        <section id="internships" className="py-24 max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center gap-16">
            <div className="flex-1 space-y-6">
              <h2 className="text-3xl font-bold text-[var(--foreground)]">World-class Internship Management</h2>
              <p className="text-[var(--muted)] text-lg leading-relaxed">
                Run your entire internship program from application to graduation. The Jeevix ERMS provides dedicated modules for mentors and interns.
              </p>
              <ul className="space-y-4 pt-4">
                {[
                  "Daily task submission and progress tracking",
                  "Automated KPI calculation (Attendance + Tasks + Quality)",
                  "Mentor review and rating systems",
                  "One-click PDF Certificate Generation"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--foreground)] font-medium">
                    <CheckCircle2 className="w-5 h-5 text-[var(--accent-2)] shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex-1 w-full">
              <div className="bg-[var(--surface)] p-8 rounded-lg border border-[var(--border)] shadow-sm">
                <h3 className="font-bold text-lg mb-6 border-b border-[var(--border)] pb-4">Intern Workflow</h3>
                <div className="space-y-4 relative before:absolute before:inset-0 before:ml-4 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-[var(--border)] before:to-transparent">
                  <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="w-8 h-8 rounded-full bg-[var(--accent)] text-white flex items-center justify-center shrink-0 shadow z-10 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">1</div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-[var(--background)] border border-[var(--border)] p-4 rounded shadow-sm">Application & Screening</div>
                  </div>
                  <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="w-8 h-8 rounded-full bg-[var(--accent-2)] text-white flex items-center justify-center shrink-0 shadow z-10 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">2</div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-[var(--background)] border border-[var(--border)] p-4 rounded shadow-sm">Offer Letter & Onboarding</div>
                  </div>
                  <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="w-8 h-8 rounded-full bg-[var(--muted)] text-white flex items-center justify-center shrink-0 shadow z-10 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">3</div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-[var(--background)] border border-[var(--border)] p-4 rounded shadow-sm">Daily Reports & Evaluation</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="bg-[var(--surface)] border-y border-[var(--border)] py-24">
          <div className="max-w-6xl mx-auto px-6 text-center">
            <h2 className="text-3xl font-bold text-[var(--foreground)] mb-4">Simple, transparent pricing</h2>
            <p className="text-[var(--muted)] mb-16">Choose the plan that fits your organization.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto text-left">
              <div className="bg-[var(--background)] p-8 rounded-lg border border-[var(--border)]">
                <h3 className="text-xl font-bold text-[var(--foreground)] mb-2">Startup</h3>
                <div className="text-3xl font-bold mb-6">$49<span className="text-lg text-[var(--muted)] font-normal">/mo</span></div>
                <ul className="space-y-3 mb-8">
                  <li className="flex gap-2 text-sm text-[var(--muted)]"><CheckCircle2 className="w-4 h-4 text-[var(--accent)]" /> Up to 50 Users</li>
                  <li className="flex gap-2 text-sm text-[var(--muted)]"><CheckCircle2 className="w-4 h-4 text-[var(--accent)]" /> Basic Analytics</li>
                  <li className="flex gap-2 text-sm text-[var(--muted)]"><CheckCircle2 className="w-4 h-4 text-[var(--accent)]" /> Community Support</li>
                </ul>
                <button className="w-full py-2 border border-[var(--border)] rounded text-[var(--accent)] font-medium hover:bg-[var(--surface-hover)]">Get Started</button>
              </div>
              
              <div className="bg-[var(--surface)] p-8 rounded-lg border-2 border-[var(--accent)] shadow-md relative">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[var(--accent)] text-white px-3 py-1 text-xs font-bold rounded-full">RECOMMENDED</div>
                <h3 className="text-xl font-bold text-[var(--foreground)] mb-2">Enterprise</h3>
                <div className="text-3xl font-bold mb-6">$199<span className="text-lg text-[var(--muted)] font-normal">/mo</span></div>
                <ul className="space-y-3 mb-8">
                  <li className="flex gap-2 text-sm text-[var(--muted)]"><CheckCircle2 className="w-4 h-4 text-[var(--accent)]" /> Unlimited Users</li>
                  <li className="flex gap-2 text-sm text-[var(--muted)]"><CheckCircle2 className="w-4 h-4 text-[var(--accent)]" /> Advanced KPI System</li>
                  <li className="flex gap-2 text-sm text-[var(--muted)]"><CheckCircle2 className="w-4 h-4 text-[var(--accent)]" /> Automated Certificates</li>
                </ul>
                <button className="w-full py-2 bg-[var(--accent)] rounded text-white font-medium hover:bg-[var(--accent-soft)]">Get Started</button>
              </div>

              <div className="bg-[var(--background)] p-8 rounded-lg border border-[var(--border)]">
                <h3 className="text-xl font-bold text-[var(--foreground)] mb-2">Custom</h3>
                <div className="text-3xl font-bold mb-6">Let's talk</div>
                <ul className="space-y-3 mb-8">
                  <li className="flex gap-2 text-sm text-[var(--muted)]"><CheckCircle2 className="w-4 h-4 text-[var(--accent)]" /> Custom Integration</li>
                  <li className="flex gap-2 text-sm text-[var(--muted)]"><CheckCircle2 className="w-4 h-4 text-[var(--accent)]" /> Dedicated Account Manager</li>
                  <li className="flex gap-2 text-sm text-[var(--muted)]"><CheckCircle2 className="w-4 h-4 text-[var(--accent)]" /> 24/7 Phone Support</li>
                </ul>
                <button className="w-full py-2 border border-[var(--border)] rounded text-[var(--accent)] font-medium hover:bg-[var(--surface-hover)]">Contact Sales</button>
              </div>
            </div>
          </div>
        </section>

        {/* Careers & Contact Section */}
        <section id="careers" className="py-24 max-w-6xl mx-auto px-6 text-center">
          <div className="bg-[var(--accent-2-soft)] rounded-xl p-12 border border-[var(--accent-soft)]">
            <h2 className="text-3xl font-bold text-[var(--foreground)] mb-4">Join our growing team</h2>
            <p className="text-[var(--foreground)] opacity-80 max-w-2xl mx-auto mb-8">
              We are always looking for talented individuals to join Jeevix Technologies. Explore our open positions and build the future of HR.
            </p>
            <button className="bg-[var(--surface)] text-[var(--accent)] px-8 py-3 rounded border border-[var(--border)] hover:bg-[var(--surface-hover)] transition-colors font-medium">
              View Open Positions
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[var(--surface)] border-t border-[var(--border)] py-12 text-center text-sm text-[var(--muted)]">
        <p>© 2026 Jeevix Technologies. All rights reserved.</p>
      </footer>
    </div>
  );
}
