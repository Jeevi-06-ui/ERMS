"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { Calendar, Loader2, Plus, Check, X, Clock } from "lucide-react";
import { auth } from "@/lib/firebase";
import { AddLeaveModal } from "@/components/dashboard/AddLeaveModal";
import { API_BASE_URL } from "@/lib/config";

interface LeaveData {
  _id: string;
  startDate: string;
  endDate: string;
  reason: string;
  type: string;
  status: string;
  createdAt: string;
  userId?: {
    name: string;
    email: string;
  };
  reviewedBy?: {
    name: string;
  };
}

export default function LeavesPage() {
  const { role } = useAuth();
  const [leaves, setLeaves] = useState<LeaveData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const token = await auth.currentUser?.getIdToken();
      const response = await fetch(`${API_BASE_URL}/api/leaves`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setLeaves(data);
      }
    } catch (error) {
      console.error("Failed to fetch leaves", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const handleStatusChange = async (id: string, status: 'approved' | 'rejected') => {
    setProcessingId(id);
    try {
      const token = await auth.currentUser?.getIdToken();
      const response = await fetch(`${API_BASE_URL}/api/leaves/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (response.ok) {
        fetchLeaves();
      }
    } catch (error) {
      console.error(`Failed to ${status} leave`, error);
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'approved': return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border border-green-500/20 bg-green-500/10 text-green-500"><Check className="w-3 h-3" /> Approved</span>;
      case 'rejected': return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border border-red-500/20 bg-red-500/10 text-red-500"><X className="w-3 h-3" /> Rejected</span>;
      default: return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border border-orange-500/20 bg-orange-500/10 text-orange-500"><Clock className="w-3 h-3" /> Pending</span>;
    }
  };

  const canApprove = role === 'super_admin' || role === 'hr';

  return (
    <div className="animate-fade-in-up">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-[var(--foreground)] mb-2">Leave Management</h1>
          <p className="text-[var(--muted)]">
            {canApprove ? "Review and manage employee time-off requests." : "Submit and track your time-off requests."}
          </p>
        </div>
        
        {!canApprove && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-[var(--accent)] hover:bg-[var(--accent-soft)] text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-all shadow-lg shadow-[rgba(74,141,255,0.2)] flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Request Leave
          </button>
        )}
      </div>

      <div className="glass-strong border border-[var(--glass-border)] rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b border-[var(--glass-border)] bg-[var(--surface-hover)]/50">
                {canApprove && <th className="px-6 py-4 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Employee</th>}
                <th className="px-6 py-4 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Dates</th>
                <th className="px-6 py-4 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Type & Reason</th>
                <th className="px-6 py-4 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Status</th>
                {canApprove && <th className="px-6 py-4 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--glass-border)]">
              {loading ? (
                <tr>
                  <td colSpan={canApprove ? 5 : 4} className="py-20 text-center">
                    <Loader2 className="w-8 h-8 text-[var(--accent)] animate-spin mx-auto" />
                  </td>
                </tr>
              ) : leaves.length === 0 ? (
                <tr>
                  <td colSpan={canApprove ? 5 : 4} className="py-20 text-center text-[var(--muted)]">
                    <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50 text-[var(--accent)]" />
                    <p className="text-lg font-medium text-[var(--foreground)]">No leave requests found</p>
                    <p className="text-sm mt-1">{canApprove ? "There are no pending requests to review." : "You haven't submitted any leave requests yet."}</p>
                  </td>
                </tr>
              ) : (
                leaves.map((leave) => (
                  <tr key={leave._id} className="hover:bg-[var(--surface-hover)] transition-colors">
                    {canApprove && (
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-medium text-[var(--foreground)]">{leave.userId?.name || 'Unknown'}</span>
                          <span className="text-xs text-[var(--muted)]">{leave.userId?.email}</span>
                        </div>
                      </td>
                    )}
                    <td className="px-6 py-4">
                      <div className="flex flex-col text-sm text-[var(--foreground)]">
                        <span>{new Date(leave.startDate).toLocaleDateString()}</span>
                        <span className="text-xs text-[var(--muted)]">to {new Date(leave.endDate).toLocaleDateString()}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-[var(--foreground)] capitalize">{leave.type}</span>
                        <span className="text-sm text-[var(--muted)] line-clamp-1 max-w-xs" title={leave.reason}>{leave.reason}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(leave.status)}
                      {leave.reviewedBy && (
                        <div className="text-[10px] text-[var(--muted)] mt-1">
                          by {leave.reviewedBy.name}
                        </div>
                      )}
                    </td>
                    {canApprove && (
                      <td className="px-6 py-4 text-right">
                        {leave.status === 'pending' ? (
                          <div className="flex items-center justify-end gap-2">
                            {processingId === leave._id ? (
                              <Loader2 className="w-5 h-5 animate-spin text-[var(--accent)] mr-4" />
                            ) : (
                              <>
                                <button 
                                  onClick={() => handleStatusChange(leave._id, 'approved')}
                                  className="p-2 text-green-500 hover:bg-green-500/10 rounded-lg transition-colors border border-green-500/20"
                                  title="Approve"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => handleStatusChange(leave._id, 'rejected')}
                                  className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors border border-red-500/20"
                                  title="Reject"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-[var(--muted)]">Processed</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AddLeaveModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchLeaves}
      />
    </div>
  );
}
