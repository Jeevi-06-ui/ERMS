"use client";

import { useState, useEffect } from "react";
import { CalendarClock, Search, Loader2, Calendar as CalendarIcon, CheckCircle2, XCircle } from "lucide-react";
import { auth } from "@/lib/firebase";
import { API_BASE_URL } from "@/lib/config";

export default function AttendancePage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  // Get today's date in local timezone YYYY-MM-DD
  const getLocalToday = () => {
    const d = new Date();
    return new Date(d.getTime() - (d.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
  };

  const [selectedDate, setSelectedDate] = useState(getLocalToday());
  const [selectedRole, setSelectedRole] = useState("intern");

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = await auth.currentUser?.getIdToken();
      
      const usersRes = await fetch(`${API_BASE_URL}/api/users?role=${selectedRole}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const usersData = await usersRes.json();
      
      const logsRes = await fetch(`${API_BASE_URL}/api/attendance?date=${selectedDate}&role=${selectedRole}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const logsData = await logsRes.json();
      
      if (usersRes.ok) setUsers(usersData);
      if (logsRes.ok) setLogs(logsData);
    } catch (error) {
      console.error("Failed to fetch attendance data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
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
              <th className="px-6 py-4 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Time Marked</th>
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
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-20 text-center text-[var(--muted)]">
                  <p>No members found for this role.</p>
                </td>
              </tr>
            ) : (
              users.map((user) => {
                const log = logs.find((l) => l.userId?._id === user._id || l.userId === user._id);
                return (
                  <tr key={user._id} className="hover:bg-[var(--surface-hover)] transition-colors group">
                    <td className="px-6 py-4 font-medium text-[var(--foreground)]">{user.name}</td>
                    <td className="px-6 py-4 text-[var(--muted)]">{user.email}</td>
                    <td className="px-6 py-4 text-[var(--muted)]">{user.department || 'None'}</td>
                    <td className="px-6 py-4 text-[var(--muted)]">{log ? new Date(log.date).toLocaleTimeString() : '--:--'}</td>
                    <td className="px-6 py-4">
                      {log ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border border-green-500/20 bg-green-500/10 text-green-400">
                          <CheckCircle2 className="w-3.5 h-3.5" /> PRESENT
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border border-red-500/20 bg-red-500/10 text-red-400">
                          <XCircle className="w-3.5 h-3.5" /> ABSENT
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
