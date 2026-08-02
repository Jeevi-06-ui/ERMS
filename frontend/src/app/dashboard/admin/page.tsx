"use client";

import { useState, useEffect } from "react";
import { ShieldCheck, Users, Briefcase, CalendarClock, Activity, ArrowRight, UserPlus, FolderPlus } from "lucide-react";
import Link from "next/link";
import { auth } from "@/lib/firebase";
import { API_BASE_URL } from "@/lib/config";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeProjects: 0,
    pendingLeaves: 0,
    systemHealth: "99.9%"
  });
  const [loading, setLoading] = useState(true);
  const [recentUsers, setRecentUsers] = useState<any[]>([]);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const token = await auth.currentUser?.getIdToken();
        if (!token) return;

        const statsRes = await fetch(`${API_BASE_URL}/api/dashboard/stats`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats((prev) => ({
            ...prev,
            totalUsers: statsData.stats.totalUsers,
            activeProjects: statsData.stats.activeProjects,
          }));
        }

        const usersRes = await fetch(`${API_BASE_URL}/api/users`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (usersRes.ok) {
          const usersData = await usersRes.json();
          setRecentUsers(usersData.slice(0, 5));
        }

        const leavesRes = await fetch(`${API_BASE_URL}/api/leaves`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (leavesRes.ok) {
          const leavesData = await leavesRes.json();
          const pendingCount = leavesData.filter((l: any) => l.status === "pending").length;
          setStats((prev) => ({ ...prev, pendingLeaves: pendingCount }));
        }
      } catch (err) {
        console.error("Failed to load admin dashboard data", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Header Banner */}
      <div className="glass-strong p-8 rounded-3xl border border-[var(--glass-border)] relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-purple-500/10 text-purple-400 border border-purple-500/20 mb-3">
            <ShieldCheck className="w-4 h-4" /> Super Admin Control Center
          </div>
          <h1 className="text-3xl font-display font-bold text-[var(--foreground)] mb-2">System Administration</h1>
          <p className="text-[var(--muted)] max-w-xl">
            Monitor infrastructure performance, manage user roles across all departments, and manage global settings.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 relative z-10">
          <Link href="/dashboard/users" className="flex items-center gap-2 bg-[var(--accent)] hover:bg-[var(--accent-soft)] text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-all shadow-lg shadow-[rgba(74,141,255,0.25)]">
            <UserPlus className="w-4 h-4" /> User Management
          </Link>
          <Link href="/dashboard/projects" className="flex items-center gap-2 bg-[var(--surface-hover)] border border-[var(--glass-border)] hover:border-[var(--accent)] text-[var(--foreground)] px-5 py-2.5 rounded-xl text-sm font-medium transition-all">
            <FolderPlus className="w-4 h-4" /> Projects Hub
          </Link>
        </div>
      </div>

      {/* Metrics Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-strong p-6 rounded-2xl border border-[var(--glass-border)] flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-[var(--muted)] mb-1">Total Users</p>
            <h3 className="text-3xl font-bold text-[var(--foreground)]">{loading ? "..." : stats.totalUsers}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-strong p-6 rounded-2xl border border-[var(--glass-border)] flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-[var(--muted)] mb-1">Active Projects</p>
            <h3 className="text-3xl font-bold text-[var(--foreground)]">{loading ? "..." : stats.activeProjects}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Briefcase className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-strong p-6 rounded-2xl border border-[var(--glass-border)] flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-[var(--muted)] mb-1">Pending Leave Requests</p>
            <h3 className="text-3xl font-bold text-[var(--foreground)]">{loading ? "..." : stats.pendingLeaves}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400">
            <CalendarClock className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-strong p-6 rounded-2xl border border-[var(--glass-border)] flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-[var(--muted)] mb-1">System Status</p>
            <h3 className="text-3xl font-bold text-green-400">{stats.systemHealth}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400">
            <Activity className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Admin Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Registered Users */}
        <div className="lg:col-span-2 glass-strong p-6 rounded-3xl border border-[var(--glass-border)]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-[var(--foreground)]">Recently Registered Accounts</h2>
              <p className="text-xs text-[var(--muted)]">Overview of system users and assigned roles</p>
            </div>
            <Link href="/dashboard/users" className="text-xs font-medium text-[var(--accent)] hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-[var(--glass-border)]">
            {recentUsers.map((u) => (
              <div key={u._id} className="py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[var(--accent)] flex items-center justify-center text-white font-bold text-sm">
                    {u.name?.charAt(0).toUpperCase() || "U"}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-[var(--foreground)]">{u.name}</h4>
                    <p className="text-xs text-[var(--muted)]">{u.email}</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-medium uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  {u.role.replace("_", " ")}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Admin Actions */}
        <div className="glass-strong p-6 rounded-3xl border border-[var(--glass-border)] flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-[var(--foreground)] mb-2">System Quick Actions</h2>
            <p className="text-xs text-[var(--muted)] mb-6">Administrative short-cuts & configurations</p>

            <div className="space-y-3">
              <Link href="/dashboard/users" className="block p-4 rounded-xl bg-[var(--surface-hover)] border border-[var(--glass-border)] hover:border-[var(--accent)] transition-all">
                <div className="font-semibold text-sm text-[var(--foreground)]">Manage User Roles</div>
                <div className="text-xs text-[var(--muted)] mt-1">Assign super admin, hr, mentor, or intern access levels</div>
              </Link>

              <Link href="/dashboard/analytics" className="block p-4 rounded-xl bg-[var(--surface-hover)] border border-[var(--glass-border)] hover:border-[var(--accent)] transition-all">
                <div className="font-semibold text-sm text-[var(--foreground)]">System Analytics</div>
                <div className="text-xs text-[var(--muted)] mt-1">Review department stats, task distribution, and performance metrics</div>
              </Link>

              <Link href="/dashboard/settings" className="block p-4 rounded-xl bg-[var(--surface-hover)] border border-[var(--glass-border)] hover:border-[var(--accent)] transition-all">
                <div className="font-semibold text-sm text-[var(--foreground)]">Global Preferences</div>
                <div className="text-xs text-[var(--muted)] mt-1">Configure company preferences and profile parameters</div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

