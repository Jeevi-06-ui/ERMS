"use client";

import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { useState, useEffect } from "react";
import { auth } from "@/lib/firebase";
import { AddProjectModal } from "@/components/dashboard/AddProjectModal";
import { 
  Users, 
  Briefcase, 
  Activity, 
  UserPlus, 
  FolderPlus, 
  FileText,
  TrendingUp,
  Clock,
  CheckCircle2
} from "lucide-react";

export default function DashboardOverview() {
  const { user, role, loading: authLoading } = useAuth();
  
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeProjects: 0,
    pendingApplications: 0,
    systemHealth: "100%"
  });
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [loadingStats, setLoadingStats] = useState(true);
  const [hasMarkedAttendance, setHasMarkedAttendance] = useState(false);
  const [markingAttendance, setMarkingAttendance] = useState(false);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);

  const fetchLeaderboard = async () => {
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) return;
      const response = await fetch("http://localhost:5000/api/leaderboard", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        setLeaderboard(await response.json());
      }
    } catch (error) {
      console.error("Failed to fetch leaderboard", error);
    }
  };

  const fetchStats = async () => {
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) return;
      const response = await fetch("http://localhost:5000/api/dashboard/stats", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
        setRecentActivities(data.recentActivities);
      }
    } catch (error) {
      console.error("Failed to fetch dashboard stats", error);
    } finally {
      setLoadingStats(false);
    }
  };

  const checkAttendance = async () => {
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) return;
      const response = await fetch("http://localhost:5000/api/attendance", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const logs = await response.json();
        // Check if any log matches today
        const todayStr = new Date().toDateString();
        const markedToday = logs.some((log: any) => new Date(log.date).toDateString() === todayStr);
        setHasMarkedAttendance(markedToday);
      }
    } catch (error) {
      console.error("Failed to check attendance", error);
    }
  };

  useEffect(() => {
    if (role === 'super_admin' || role === 'hr') {
      fetchStats();
      fetchLeaderboard();
    } else if (role === 'intern' || role === 'employee') {
      checkAttendance();
      fetchLeaderboard();
      setLoadingStats(false);
    } else {
      setLoadingStats(false);
    }
  }, [role, auth.currentUser]);

  if (authLoading || (!role && role !== 'unauthorized')) {
    return <div className="animate-pulse h-96 bg-[var(--surface-hover)] rounded-3xl" />;
  }

  // --- UNAUTHORIZED OVERVIEW ---
  if (role === 'unauthorized') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center animate-fade-in-up">
        <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center mb-6 border border-red-500/20">
          <span className="text-3xl">🔒</span>
        </div>
        <h1 className="text-3xl font-display font-bold text-[var(--foreground)] mb-4">Account Pending Verification</h1>
        <p className="text-[var(--muted)] max-w-md mx-auto mb-8">
          You have successfully logged in, but your account has not been activated by an Administrator yet. Please contact your HR manager or Super Admin to grant you access.
        </p>
        <button 
          onClick={() => window.location.href = '/login'}
          className="px-6 py-3 bg-[var(--accent)] hover:bg-[var(--accent-soft)] text-[var(--foreground)] rounded-xl font-medium transition-all shadow-[0_0_20px_rgba(74,141,255,0.3)]"
        >
          Return to Login
        </button>
      </div>
    );
  }

  // --- INTERN OVERVIEW ---
  if (role === 'intern' || role === 'employee') {
    const handleMarkAttendance = async () => {
      setMarkingAttendance(true);
      try {
        const token = await auth.currentUser?.getIdToken();
        const response = await fetch("http://localhost:5000/api/attendance/mark", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.ok) {
          setHasMarkedAttendance(true);
        } else {
          alert("Failed to mark attendance.");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setMarkingAttendance(false);
      }
    };

    return (
      <div className="space-y-8 animate-fade-in-up">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-3xl glass-panel p-8 md:p-10 border border-[var(--glass-border)] shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--accent)] opacity-20 blur-[100px] rounded-full translate-x-1/2 -translate-y-1/2" />
          <div className="relative z-10 max-w-2xl">
            <h1 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-3 flex items-center gap-3">
              Welcome back, {user?.displayName || 'User'} <span className="animate-wave inline-block origin-[70%_70%]">👋</span>
            </h1>
            <p className="text-[var(--muted)] text-lg">
              You have 3 pending tasks for today. Don't forget to mark your attendance!
            </p>
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-strong p-8 rounded-3xl border border-[var(--glass-border)] hover:border-[var(--glass-border)] transition-colors card-sheen">
            <h3 className="text-xl font-bold text-[var(--foreground)] mb-2">My Tasks</h3>
            <p className="text-[var(--muted)] mb-6">You have 3 active tasks</p>
            <button className="w-full py-3 rounded-xl bg-[var(--surface-hover)] hover:bg-[var(--surface-hover)] text-[var(--foreground)] font-medium transition-colors border border-[var(--glass-border)]">
              View Tasks
            </button>
          </div>
          
          <div className="glass-strong p-8 rounded-3xl border border-[rgba(74,141,255,0.2)] hover:border-[rgba(74,141,255,0.4)] transition-colors card-glow relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-[rgba(74,141,255,0.1)] to-transparent" />
            <div className="relative z-10">
              <h3 className="text-xl font-bold text-[var(--foreground)] mb-2">Attendance</h3>
              <p className="text-[var(--muted)] mb-6">
                {hasMarkedAttendance ? "Marked Present today" : "Not marked yet"}
              </p>
              
              {hasMarkedAttendance ? (
                <button disabled className="w-full py-3 rounded-xl bg-green-500/20 text-green-400 font-medium border border-green-500/30 flex justify-center items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" /> Present
                </button>
              ) : (
                <button 
                  onClick={handleMarkAttendance}
                  disabled={markingAttendance}
                  className="w-full py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-soft)] text-[var(--foreground)] font-medium transition-colors shadow-[0_0_20px_rgba(74,141,255,0.3)] disabled:opacity-50"
                >
                  {markingAttendance ? "Marking..." : "Mark Present"}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Leaderboard Widget */}
        <div className="glass-strong rounded-3xl border border-[var(--glass-border)] p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-display font-bold text-[var(--foreground)] flex items-center gap-2">
              <span className="text-2xl">🏆</span> Top Performers
            </h2>
          </div>
          <div className="space-y-4">
            {leaderboard.map((user, i) => (
              <div key={user._id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-[var(--surface-hover)] transition-colors border border-transparent hover:border-[var(--glass-border)]">
                <div className="w-8 text-center font-bold text-[var(--muted)]">#{i + 1}</div>
                <div className="w-10 h-10 rounded-full bg-[linear-gradient(135deg,var(--accent),var(--accent-2))] flex items-center justify-center text-[var(--foreground)] font-bold text-sm shadow-[0_0_15px_rgba(74,141,255,0.3)]">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-[var(--foreground)]">{user.name}</h4>
                  <p className="text-xs text-[var(--muted)]">{user.department} • {user.badges?.length || 0} badges</p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-[var(--accent)]">{user.points}</span>
                  <span className="text-xs text-[var(--muted)] ml-1">pts</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // --- SUPER ADMIN OVERVIEW ---
  const statCards = [
    { title: "Total Users", value: stats.totalUsers.toString(), change: "+12%", icon: Users, color: "var(--accent)" },
    { title: "Active Projects", value: stats.activeProjects.toString(), change: "+4", icon: Briefcase, color: "#c8b7ff" },
    { title: "Pending Applications", value: stats.pendingApplications.toString(), change: "-2", icon: FileText, color: "#ff8b4a" },
    { title: "System Health", value: stats.systemHealth, change: "Stable", icon: Activity, color: "#4aff8b" },
  ];

  if (loadingStats) {
    return <div className="animate-pulse h-96 bg-[var(--surface-hover)] rounded-3xl" />;
  }

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Welcome Banner */}
      <div className="glass-panel p-8 rounded-3xl relative overflow-hidden card-sheen">
        <div className="absolute top-0 right-0 p-8 opacity-20 pointer-events-none">
          <TrendingUp className="w-32 h-32 text-[var(--accent)]" />
        </div>
        <div className="relative z-10">
          <h1 className="text-3xl font-display font-bold text-[var(--foreground)] mb-2">
            Welcome back, {user?.email?.split('@')[0] || "Admin"} 👋
          </h1>
          <p className="text-[var(--muted)] max-w-2xl">
            Here's what's happening across Jeevix Technologies today. System load is normal and 18 new intern applications require review.
          </p>
          
          <div className="flex gap-4 mt-6">
            <Link href="/dashboard/users" className="flex items-center gap-2 bg-[var(--accent)] hover:bg-[var(--accent-soft)] text-[var(--foreground)] px-5 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-[0_0_20px_rgba(74,141,255,0.3)]">
              <UserPlus className="w-4 h-4" /> Add User
            </Link>
            <button 
              onClick={() => setIsProjectModalOpen(true)}
              className="flex items-center gap-2 bg-[var(--surface-hover)] hover:bg-[var(--surface-hover)] border border-[var(--glass-border)] text-[var(--foreground)] px-5 py-2.5 rounded-xl text-sm font-medium transition-colors"
            >
              <FolderPlus className="w-4 h-4" /> New Project
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <div key={i} className="glass-strong p-6 rounded-2xl border border-[var(--glass-border)] hover:border-[var(--glass-border)] transition-colors card-glow group">
            <div className="flex justify-between items-start mb-4">
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center bg-opacity-10 border border-opacity-20"
                style={{ backgroundColor: `${stat.color}15`, borderColor: `${stat.color}30` }}
              >
                <stat.icon className="w-6 h-6" style={{ color: stat.color }} />
              </div>
              <span className="flex items-center text-xs font-medium px-2.5 py-1 rounded-full bg-[var(--surface-hover)] text-[var(--muted)]">
                {stat.change}
              </span>
            </div>
            <div>
              <h3 className="text-3xl font-display font-bold text-[var(--foreground)] mb-1 group-hover:scale-105 transform origin-left transition-transform duration-300">
                {stat.value}
              </h3>
              <p className="text-[var(--muted)] text-sm">{stat.title}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 glass-strong rounded-3xl border border-[var(--glass-border)] p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-display font-bold text-[var(--foreground)]">Recent Activity</h2>
            <button className="text-sm text-[var(--accent)] hover:text-[var(--accent-soft)] transition-colors">
              View All
            </button>
          </div>
          
          <div className="space-y-6">
            {recentActivities.map((activity, i) => (
              <div key={activity.id} className="flex gap-4 relative">
                {/* Timeline line */}
                {i !== recentActivities.length - 1 && (
                  <div className="absolute left-5 top-10 bottom-[-24px] w-[1px] bg-white/10" />
                )}
                
                <div className="w-10 h-10 rounded-full bg-[var(--surface-hover)] border border-[var(--glass-border)] flex items-center justify-center flex-shrink-0 z-10">
                  {activity.type === 'approval' ? <CheckCircle2 className="w-4 h-4 text-green-400" /> :
                   activity.type === 'project' ? <Briefcase className="w-4 h-4 text-blue-400" /> :
                   activity.type === 'system' ? <Activity className="w-4 h-4 text-purple-400" /> :
                   <Users className="w-4 h-4 text-orange-400" />}
                </div>
                
                <div className="flex-1 pt-2">
                  <p className="text-sm text-[var(--foreground)]/90">{activity.text}</p>
                  <div className="flex items-center gap-1.5 mt-1 text-xs text-[var(--muted)]">
                    <Clock className="w-3 h-3" />
                    {activity.time}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Insights Widget */}
        <div className="glass-strong rounded-3xl border border-[var(--glass-border)] p-8 flex flex-col">
          <h2 className="text-xl font-display font-bold text-[var(--foreground)] mb-6">System Load</h2>
          <div className="flex-1 flex flex-col justify-center items-center">
            {/* Mock Circular Progress */}
            <div className="relative w-40 h-40 flex items-center justify-center mb-6">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" className="stroke-[rgba(255,255,255,0.05)] fill-none" strokeWidth="8" />
                <circle cx="50" cy="50" r="40" className="stroke-[var(--accent)] fill-none drop-shadow-[0_0_10px_rgba(74,141,255,0.5)]" strokeWidth="8" strokeDasharray="251.2" strokeDashoffset="62.8" strokeLinecap="round" />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-bold text-[var(--foreground)] font-display">75%</span>
                <span className="text-xs text-[var(--muted)] uppercase tracking-wider">Capacity</span>
              </div>
            </div>
            
            <p className="text-center text-sm text-[var(--muted)] px-4">
              Database and compute resources are operating at 75% capacity. Expected to peak at 82% during afternoon hours.
            </p>
          </div>
        </div>
      </div>

      {/* Leaderboard Widget */}
      <div className="glass-strong rounded-3xl border border-[var(--glass-border)] p-8 mt-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-display font-bold text-[var(--foreground)] flex items-center gap-2">
            <span className="text-2xl">🏆</span> Top Performers Leaderboard
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {leaderboard.map((user, i) => (
            <div key={user._id} className="flex items-center gap-4 p-4 rounded-xl bg-[var(--surface-hover)] border border-[var(--glass-border)] hover:border-[var(--accent)] transition-colors card-sheen">
              <div className="w-8 text-xl font-bold text-[var(--muted)]">#{i + 1}</div>
              <div className="w-12 h-12 rounded-full bg-[linear-gradient(135deg,var(--accent),var(--accent-2))] flex items-center justify-center text-[var(--foreground)] font-bold text-lg shadow-[0_0_15px_rgba(74,141,255,0.3)]">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <h4 className="text-base font-bold text-[var(--foreground)]">{user.name}</h4>
                <p className="text-xs text-[var(--muted)]">{user.department} • {user.badges?.length || 0} badges</p>
              </div>
              <div className="text-right">
                <span className="text-lg font-bold text-[var(--accent)]">{user.points}</span>
                <p className="text-xs text-[var(--muted)]">pts</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <AddProjectModal 
        isOpen={isProjectModalOpen} 
        onClose={() => setIsProjectModalOpen(false)}
        onSuccess={fetchStats}
      />
    </div>
  );
}
