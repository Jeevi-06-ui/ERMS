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
  MessageSquare,
  ClipboardList,
  LogOut
} from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

const navItems = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard, roles: ["super_admin", "hr", "mentor", "employee", "intern"] },
  { name: "Users", href: "/dashboard/users", icon: Users, roles: ["super_admin", "hr"] },
  { name: "Interns", href: "/dashboard/interns", icon: GraduationCap, roles: ["super_admin", "hr", "mentor"] },
  { name: "Projects", href: "/dashboard/projects", icon: Briefcase, roles: ["super_admin", "hr", "mentor"] },
  { name: "My Tasks", href: "/dashboard/projects", icon: Briefcase, roles: ["employee", "intern"] },
  { name: "Attendance", href: "/dashboard/attendance", icon: CalendarClock, roles: ["super_admin", "hr"] },
  { name: "Leaves", href: "/dashboard/leaves", icon: CalendarDays, roles: ["super_admin", "hr", "employee", "intern"] },
  { name: "Documents", href: "/dashboard/documents", icon: FileText, roles: ["super_admin", "hr", "employee", "intern"] },
  { name: "Reports", href: "/dashboard/reports", icon: ClipboardList, roles: ["super_admin", "hr", "mentor", "intern"] },
  { name: "Chat", href: "/dashboard/chat", icon: MessageSquare, roles: ["super_admin", "hr", "mentor", "employee", "intern"] },
  { name: "Analytics", href: "/dashboard/analytics", icon: LineChart, roles: ["super_admin", "hr"] },
  { name: "Settings", href: "/dashboard/settings", icon: Settings, roles: ["super_admin"] },
];

export function Sidebar() {
  const pathname = usePathname();
  const { role, dbUser } = useAuth(); // Import useAuth to get role and user details

  const handleLogout = async () => {
    try {
      await signOut(auth);
      window.location.href = "/login";
    } catch (error) {
      console.error("Failed to log out", error);
    }
  };

  // Filter items based on user role
  // If role is null (loading), we can default to showing nothing or a skeleton
  const visibleNavItems = navItems.filter(item => !role || item.roles.includes(role));

  return (
    <div className="hidden md:flex flex-col bg-[var(--surface)] border-r border-[var(--border)]">
      <aside className="w-64 flex-1 flex flex-col relative z-20">
        <div className="h-16 flex items-center px-6 border-b border-[var(--border)]">
          <Link href="/" className="text-xl font-medium tracking-tight text-[var(--foreground)] flex items-center gap-2">
            <Building2 className="w-6 h-6 text-[var(--accent)]" />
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
                className={`flex items-center px-4 py-2.5 text-[14px] font-medium rounded-r-full mr-4 transition-colors ${
                  isActive
                    ? "bg-[var(--accent-2-soft)] text-[var(--accent)] font-semibold"
                    : "text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
                }`}
              >
                <item.icon className={`mr-3 h-5 w-5 ${isActive ? "text-[var(--accent)]" : "text-[var(--muted)]"}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[var(--border)]">
          <div className="flex items-center justify-between group px-2 py-2">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-[var(--accent)] flex items-center justify-center text-white font-medium text-sm flex-shrink-0">
                {dbUser?.name?.charAt(0).toUpperCase() || "U"}
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="font-medium text-[13px] text-[var(--foreground)] truncate">
                  {dbUser?.name || "Loading..."}
                </span>
                <span className="text-[11px] text-[var(--muted)] capitalize truncate">
                  {role?.replace('_', ' ') || "User"}
                </span>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="w-8 h-8 rounded-full hover:bg-[var(--surface-hover)] text-[var(--muted)] hover:text-[var(--foreground)] flex items-center justify-center transition-colors flex-shrink-0"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
