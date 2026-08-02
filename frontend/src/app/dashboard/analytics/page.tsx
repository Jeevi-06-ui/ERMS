"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { auth } from "@/lib/firebase";
import { API_BASE_URL } from "@/lib/config";
import { Loader2, Download, PieChart as PieChartIcon, BarChart3, Users, CalendarCheck } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

interface AnalyticsData {
  users: { _id: string; count: number }[];
  tasks: { _id: string; count: number }[];
  leaves: { _id: string; count: number }[];
  points: { _id: string; totalPoints: number }[];
}

const COLORS = ['#4a8dff', '#4f46e5', '#10b981', '#f59e0b', '#ef4444'];

export default function AnalyticsPage() {
  const { role, loading: authLoading } = useAuth();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = await auth.currentUser?.getIdToken();
        const response = await fetch(`${API_BASE_URL}/api/analytics`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.ok) {
          setData(await response.json());
        }
      } catch (error) {
        console.error("Failed to fetch analytics", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const handleExportCSV = () => {
    if (!data) return;

    // A simple CSV string builder for the aggregated data
    let csv = "Category,Type,Value\n";
    data.users.forEach(u => csv += `Users,${u._id},${u.count}\n`);
    data.tasks.forEach(t => csv += `Tasks,${t._id},${t.count}\n`);
    data.leaves.forEach(l => csv += `Leaves,${l._id},${l.count}\n`);
    data.points.forEach(p => csv += `Points,${p._id || 'Unassigned'},${p.totalPoints}\n`);

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `company_analytics_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (authLoading || loading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-[var(--accent)] animate-spin" /></div>;
  }

  if (role !== 'super_admin' && role !== 'hr') {
    return <div className="text-center py-20 text-[var(--muted)]">Access Denied. Admins and HR only.</div>;
  }

  return (
    <div className="animate-fade-in-up space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold text-[var(--foreground)] tracking-tight">Advanced Analytics</h1>
          <p className="text-[var(--muted)] mt-1">Company-wide insights and data reports</p>
        </div>
        <button 
          onClick={handleExportCSV}
          className="flex items-center gap-2 bg-[var(--accent)] text-white px-4 py-2 rounded-xl text-sm font-bold shadow-[0_4px_15px_rgba(74,141,255,0.3)] hover:bg-[var(--accent-soft)] transition-colors"
        >
          <Download className="w-4 h-4" /> Export CSV Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* User Distribution */}
        <div className="glass-strong p-6 rounded-2xl border border-[var(--glass-border)]">
          <h3 className="text-lg font-bold text-[var(--foreground)] flex items-center gap-2 mb-6">
            <Users className="w-5 h-5 text-[var(--accent)]" /> Employee Roles
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.users || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="count"
                  nameKey="_id"
                >
                  {data?.users.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--glass-border)', borderRadius: '12px' }}
                  itemStyle={{ color: 'var(--foreground)' }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Task Completion */}
        <div className="glass-strong p-6 rounded-2xl border border-[var(--glass-border)]">
          <h3 className="text-lg font-bold text-[var(--foreground)] flex items-center gap-2 mb-6">
            <BarChart3 className="w-5 h-5 text-[#10b981]" /> Task Statuses
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.tasks || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" />
                <XAxis dataKey="_id" stroke="var(--muted)" />
                <YAxis stroke="var(--muted)" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--glass-border)', borderRadius: '12px' }}
                  cursor={{ fill: 'var(--surface-hover)' }}
                />
                <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Points by Department */}
        <div className="glass-strong p-6 rounded-2xl border border-[var(--glass-border)]">
          <h3 className="text-lg font-bold text-[var(--foreground)] flex items-center gap-2 mb-6">
            <PieChartIcon className="w-5 h-5 text-[#f59e0b]" /> Points by Department
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.points || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" />
                <XAxis type="number" stroke="var(--muted)" />
                <YAxis dataKey="_id" type="category" stroke="var(--muted)" width={100} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--glass-border)', borderRadius: '12px' }}
                  cursor={{ fill: 'var(--surface-hover)' }}
                />
                <Bar dataKey="totalPoints" fill="#f59e0b" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Leave Requests */}
        <div className="glass-strong p-6 rounded-2xl border border-[var(--glass-border)]">
          <h3 className="text-lg font-bold text-[var(--foreground)] flex items-center gap-2 mb-6">
            <CalendarCheck className="w-5 h-5 text-[#ef4444]" /> Leave Requests
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.leaves || []}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="count"
                  nameKey="_id"
                  label={(props: any) => `${props.name || props._id || ''} ${(((props.percent || 0) * 100)).toFixed(0)}%`}
                >
                  {data?.leaves.map((entry, index) => {
                    let color = '#4a8dff';
                    if (entry._id === 'approved') color = '#10b981';
                    if (entry._id === 'rejected') color = '#ef4444';
                    if (entry._id === 'pending') color = '#f59e0b';
                    return <Cell key={`cell-${index}`} fill={color} />;
                  })}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--glass-border)', borderRadius: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
