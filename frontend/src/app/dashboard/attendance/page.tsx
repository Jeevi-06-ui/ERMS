"use client";

import { useState, useEffect } from "react";
import { CalendarClock, Search, Loader2, Calendar as CalendarIcon, CheckCircle2, XCircle } from "lucide-react";
import { auth } from "@/lib/firebase";

export default function AttendancePage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  // Get today's date in local timezone YYYY-MM-DD
  const getLocalToday = () => {
    const d = new Date();
    return new Date(d.getTime() - (d.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
  };

  const [selectedDate, setSelectedDate] = useState(getLocalToday());
  const [selectedRole, setSelectedRole] = useState("intern");

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const token = await auth.currentUser?.getIdToken();
      const response = await fetch(`http://localhost:5000/api/attendance?date=${selectedDate}&role=${selectedRole}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setLogs(data);
      }
    } catch (error) {
      console.error("Failed to fetch attendance logs", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [selectedDate, selectedRole]);

  return (
    <div className="animate-fade-in-up">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-[var(--foreground)] mb-2">Attendance Logs</h1>
          <p className="text-[var(--muted)]">Track daily presence of your team members.</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="flex bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-xl p-1">
          <button 
            onClick={() => setSelectedRole("intern")}
            className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors ${selectedRole === 'intern' ? 'bg-[var(--accent)] text-[var(--foreground)] shadow-lg' : 'text-[var(--muted)] hover:text-[var(--foreground)]'}`}
          >
            Interns
          </button>
          <button 
            onClick={() => setSelectedRole("employee")}
            className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors ${selectedRole === 'employee' ? 'bg-[var(--accent)] text-[var(--foreground)] shadow-lg' : 'text-[var(--muted)] hover:text-[var(--foreground)]'}`}
          >
            Employees
          </button>
        </div>

        <div className="relative ml-auto">
          <CalendarIcon className="w-4 h-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[var(--muted)] focus:text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
          />
        </div>
      </div>

      {/* List */}
      <div className="glass-strong border border-[var(--glass-border)] rounded-2xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--glass-border)] bg-[var(--surface-hover)]">
              <th className="px-6 py-4 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Member Name</th>
              <th className="px-6 py-4 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Email</th>
              <th className="px-6 py-4 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Department</th>
              <th className="px-6 py-4 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Date & Time</th>
              <th className="px-6 py-4 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-20 text-center">
                  <Loader2 className="w-8 h-8 text-[var(--accent)] animate-spin mx-auto" />
                </td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-20 text-center text-[var(--muted)]">
                  <CalendarClock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No attendance logs found for this date.</p>
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log._id} className="hover:bg-[var(--surface-hover)] transition-colors group">
                  <td className="px-6 py-4 font-medium text-[var(--foreground)]">{log.userId?.name || 'Unknown'}</td>
                  <td className="px-6 py-4 text-[var(--muted)]">{log.userId?.email || 'N/A'}</td>
                  <td className="px-6 py-4 text-[var(--muted)]">{log.userId?.department || 'N/A'}</td>
                  <td className="px-6 py-4 text-[var(--muted)]">{new Date(log.date).toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border border-green-500/20 bg-green-500/10 text-green-400">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {log.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
