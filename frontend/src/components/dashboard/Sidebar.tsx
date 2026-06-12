"use client";

import { useAuth } from "@/context/AuthContext";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  Briefcase, 
  CalendarClock, 
  FileText, 
  LineChart, 
  Settings,
  Building2,
  CalendarDays,
  MessageSquare
} from "lucide-react";

const navItems = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard, roles: ["super_admin", "hr", "mentor", "employee", "intern"] },
  { name: "Users", href: "/dashboard/users", icon: Users, roles: ["super_admin", "hr"] },
  { name: "Interns", href: "/dashboard/interns", icon: GraduationCap, roles: ["super_admin", "hr", "mentor"] },
  { name: "Projects", href: "/dashboard/projects", icon: Briefcase, roles: ["super_admin", "hr", "mentor"] },
  { name: "My Tasks", href: "/dashboard/projects", icon: Briefcase, roles: ["employee", "intern"] },
  { name: "Attendance", href: "/dashboard/attendance", icon: CalendarClock, roles: ["super_admin", "hr"] },
  { name: "Leaves", href: "/dashboard/leaves", icon: CalendarDays, roles: ["super_admin", "hr", "employee", "intern"] },
  { name: "Documents", href: "/dashboard/documents", icon: FileText, roles: ["super_admin", "hr", "employee", "intern"] },
  { name: "Chat", href: "/dashboard/chat", icon: MessageSquare, roles: ["super_admin", "hr", "mentor", "employee", "intern"] },
  { name: "Analytics", href: "/dashboard/analytics", icon: LineChart, roles: ["super_admin", "hr"] },
  { name: "Settings", href: "/dashboard/settings", icon: Settings, roles: ["super_admin"] },
];

export function Sidebar() {
  const pathname = usePathname();
  const { role } = useAuth(); // Import useAuth to get role

  // Filter items based on user role
  // If role is null (loading), we can default to showing nothing or a skeleton
  const visibleNavItems = navItems.filter(item => !role || item.roles.includes(role));

  return (
    <div className="hidden md:flex flex-col py-6 pl-6">
      <aside className="w-64 flex-1 flex flex-col rounded-[32px] border border-[var(--glass-border)] bg-[var(--surface)] shadow-[0_20px_40px_rgba(0,0,0,0.08)] relative z-20 overflow-hidden spring-hover">
        <div className="h-24 flex items-center justify-center border-b border-[var(--border)]">
          <Link href="/" className="text-2xl font-bold tracking-tighter text-[var(--foreground)] font-display flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[var(--foreground)] flex items-center justify-center shadow-[0_10px_20px_rgba(0,0,0,0.1)]">
              <Building2 className="w-5 h-5 text-[var(--background)]" />
            </div>
            Jeevix
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
          {visibleNavItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center px-4 py-3.5 text-[15px] font-bold rounded-2xl transition-all ${
                  isActive
                    ? "bg-[var(--foreground)] text-[var(--background)] shadow-[0_8px_20px_rgba(0,0,0,0.1)]"
                    : "text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
                }`}
              >
                <item.icon className={`mr-4 h-5 w-5 ${isActive ? "text-[var(--background)]" : "text-[var(--muted)]"}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[var(--border)]">
          <div className="bg-[var(--surface-hover)] rounded-2xl p-5 border border-[var(--glass-border)] relative overflow-hidden group cursor-pointer spring-hover">
            <h4 className="font-bold text-[15px] text-[var(--foreground)] mb-1">Upgrade Plan</h4>
            <p className="text-[13px] text-[var(--muted)] mb-4">Unlock advanced AI Analytics.</p>
            <button className="w-full py-2.5 bg-[var(--foreground)] text-[var(--background)] text-sm font-bold rounded-xl transition-transform active:scale-95">
              View Plans
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
