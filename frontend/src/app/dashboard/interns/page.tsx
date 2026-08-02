"use client";

import { useState, useEffect } from "react";
import { GraduationCap, Search, MoreVertical, Loader2, Mail, Star } from "lucide-react";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { AddReviewModal } from "@/components/dashboard/AddReviewModal";
import { API_BASE_URL } from "@/lib/config";

interface InternData {
  _id: string;
  name: string;
  email: string;
  role: string;
  status?: string;
  department?: string;
}

export default function InternsPage() {
  const { role } = useAuth();
  const [interns, setInterns] = useState<InternData[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewUserId, setReviewUserId] = useState<string | null>(null);
  const [reviewUserName, setReviewUserName] = useState("");

  const fetchInterns = async () => {
    try {
      const token = await auth.currentUser?.getIdToken();
      const response = await fetch(`${API_BASE_URL}/api/users?role=intern`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setInterns(data);
      }
    } catch (error) {
      console.error("Failed to fetch interns", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterns();
  }, []);

  return (
    <div className="animate-fade-in-up">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-[var(--foreground)] mb-2">Interns Directory</h1>
          <p className="text-[var(--muted)]">View and manage all active interns.</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex gap-4 mb-8">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Search interns by name or email..." 
            className="w-full bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
          />
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 text-[var(--accent)] animate-spin" />
        </div>
      ) : interns.length === 0 ? (
        <div className="text-center py-20 glass-strong rounded-3xl border border-[var(--glass-border)]">
          <GraduationCap className="w-12 h-12 text-[var(--muted)] mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-bold text-[var(--foreground)] mb-2">No Interns Found</h3>
          <p className="text-[var(--muted)] max-w-sm mx-auto mb-6">There are currently no interns registered in the system.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {interns.map((intern) => (
            <div key={intern._id} className="glass-strong rounded-2xl border border-[var(--glass-border)] p-6 hover:border-[var(--glass-border)] transition-all card-sheen group flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full bg-[linear-gradient(135deg,var(--accent),var(--accent-2))] flex items-center justify-center shadow-[0_0_20px_rgba(74,141,255,0.4)] mb-4 text-2xl font-bold text-[var(--foreground)]">
                {intern.name.charAt(0).toUpperCase()}
              </div>
              <h3 className="text-xl font-bold text-[var(--foreground)] mb-1 group-hover:text-[var(--accent-soft)] transition-colors">
                {intern.name}
              </h3>
              <p className="text-[var(--muted)] text-sm mb-4">
                {intern.department || 'No Department'}
              </p>
              
              <div className="w-full pt-4 border-t border-[var(--glass-border)] flex items-center justify-center text-sm text-[var(--muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer mb-3">
                <Mail className="w-4 h-4 mr-2" />
                <span className="truncate">{intern.email}</span>
              </div>

              {(role === 'super_admin' || role === 'hr' || role === 'mentor') && (
                <button
                  onClick={() => {
                    setReviewUserId(intern._id);
                    setReviewUserName(intern.name);
                  }}
                  className="w-full flex items-center justify-center gap-2 bg-[var(--glass-bg)] hover:bg-[rgba(74,141,255,0.1)] border border-[var(--glass-border)] hover:border-[rgba(74,141,255,0.3)] text-[var(--foreground)] px-4 py-2 rounded-xl text-xs font-medium transition-all"
                >
                  <Star className="w-3.5 h-3.5 text-yellow-400" /> Write Review
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <AddReviewModal 
        isOpen={!!reviewUserId}
        onClose={() => { setReviewUserId(null); setReviewUserName(""); }}
        userId={reviewUserId}
        userName={reviewUserName}
        onSuccess={fetchInterns}
      />
    </div>
  );
}
