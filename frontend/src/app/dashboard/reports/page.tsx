"use client";

import { useState, useEffect } from "react";
import { ClipboardList, CheckCircle2, Star, Clock } from "lucide-react";
import { getAuth } from "firebase/auth";
import { useAuth } from "@/context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { API_BASE_URL } from "@/lib/config";

export default function ReportsPage() {
  const { role } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [workDone, setWorkDone] = useState("");
  const [hoursWorked, setHoursWorked] = useState("");
  const [challenges, setChallenges] = useState("");
  const [tomorrowPlan, setTomorrowPlan] = useState("");

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) return;
      const token = await user.getIdToken();

      const res = await fetch(`${API_BASE_URL}/api/reports`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setReports(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) return;
      const token = await user.getIdToken();

      const res = await fetch(`${API_BASE_URL}/api/reports`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({
          workDone,
          hoursWorked: Number(hoursWorked),
          challenges,
          tomorrowPlan
        })
      });

      if (res.ok) {
        setWorkDone("");
        setHoursWorked("");
        setChallenges("");
        setTomorrowPlan("");
        fetchReports();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReview = async (id: string, status: string, score: number) => {
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) return;
      const token = await user.getIdToken();

      const res = await fetch(`${API_BASE_URL}/api/reports/${id}/review`, {
        method: "PATCH",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({
          status,
          qualityScore: score,
          feedback: status === 'approved' ? "Great work!" : "Please improve."
        })
      });

      if (res.ok) {
        fetchReports();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold text-[var(--foreground)]">Daily Reports</h1>
        <p className="text-[var(--muted)] text-sm">Submit your daily progress and view mentor feedback.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Submission Form (Only for Interns) */}
        {role === "intern" && (
          <div className="lg:col-span-1 bg-[var(--surface)] p-6 rounded-[0.5rem] border border-[var(--border)] shadow-sm h-fit">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-[var(--accent)]" /> Submit Report
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-[var(--foreground)]">What did you do today?</label>
                <textarea 
                  required
                  value={workDone}
                  onChange={(e) => setWorkDone(e.target.value)}
                  className="w-full mt-1 p-2 bg-[var(--background)] border border-[var(--border)] rounded text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  rows={3}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-[var(--foreground)]">Hours Worked</label>
                <input 
                  type="number" 
                  required
                  min="1" max="14"
                  value={hoursWorked}
                  onChange={(e) => setHoursWorked(e.target.value)}
                  className="w-full mt-1 p-2 bg-[var(--background)] border border-[var(--border)] rounded text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-[var(--foreground)]">Challenges (Optional)</label>
                <textarea 
                  value={challenges}
                  onChange={(e) => setChallenges(e.target.value)}
                  className="w-full mt-1 p-2 bg-[var(--background)] border border-[var(--border)] rounded text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  rows={2}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-[var(--foreground)]">Plan for Tomorrow</label>
                <textarea 
                  required
                  value={tomorrowPlan}
                  onChange={(e) => setTomorrowPlan(e.target.value)}
                  className="w-full mt-1 p-2 bg-[var(--background)] border border-[var(--border)] rounded text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  rows={2}
                />
              </div>
              <button 
                type="submit" 
                disabled={submitting}
                className="w-full bg-[var(--accent)] text-white py-2 rounded text-sm font-medium hover:bg-[var(--accent-soft)] transition-colors disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit Report"}
              </button>
            </form>
          </div>
        )}

        {/* Reports List */}
        <div className={role === "intern" ? "lg:col-span-2" : "lg:col-span-3"}>
          {loading ? (
            <div className="text-[var(--muted)]">Loading reports...</div>
          ) : reports.length === 0 ? (
            <div className="bg-[var(--surface)] p-12 rounded-[0.5rem] border border-[var(--border)] text-center">
              <ClipboardList className="w-12 h-12 text-[var(--muted)] mx-auto mb-3 opacity-20" />
              <h3 className="text-lg font-medium text-[var(--foreground)]">No reports yet</h3>
            </div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence>
                {reports.map((report: any) => (
                  <motion.div 
                    key={report._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-[var(--surface)] p-5 rounded-[0.5rem] border border-[var(--border)] shadow-sm"
                  >
                    <div className="flex justify-between items-start mb-4 border-b border-[var(--border)] pb-4">
                      <div>
                        <h3 className="font-bold text-[var(--foreground)] text-lg">
                          {report.internId?.name || "Intern"}
                        </h3>
                        <div className="flex items-center gap-4 text-[var(--muted)] text-xs mt-1">
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3"/> {report.hoursWorked} hrs</span>
                          <span>{new Date(report.date).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div>
                        {report.mentorReview?.status === 'pending' ? (
                           <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded font-medium">Pending Review</span>
                        ) : report.mentorReview?.status === 'approved' ? (
                           <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded font-medium flex items-center gap-1">
                             <CheckCircle2 className="w-3 h-3" /> Approved ({report.mentorReview.qualityScore}/10)
                           </span>
                        ) : (
                           <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded font-medium">Rejected</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="space-y-3 text-sm text-[var(--foreground)]">
                      <div><strong className="text-[var(--muted)] block text-xs">Work Done:</strong> {report.workDone}</div>
                      {report.challenges && <div><strong className="text-[var(--muted)] block text-xs">Challenges:</strong> {report.challenges}</div>}
                      <div><strong className="text-[var(--muted)] block text-xs">Tomorrow's Plan:</strong> {report.tomorrowPlan}</div>
                    </div>

                    {/* Mentor Actions */}
                    {['mentor', 'super_admin', 'hr'].includes(role || '') && report.mentorReview?.status === 'pending' && (
                      <div className="mt-6 pt-4 border-t border-[var(--border)] flex items-center justify-between">
                        <div className="text-sm font-medium text-[var(--muted)] flex items-center gap-2">
                          Rate Quality:
                          <div className="flex">
                            {[2, 4, 6, 8, 10].map(score => (
                              <button 
                                key={score}
                                onClick={() => handleReview(report._id, 'approved', score)}
                                className="p-1 hover:text-[var(--accent)] transition-colors text-[var(--border)]"
                                title={`Rate ${score}/10`}
                              >
                                <Star className="w-4 h-4 fill-current" />
                              </button>
                            ))}
                          </div>
                        </div>
                        <button 
                          onClick={() => handleReview(report._id, 'rejected', 0)}
                          className="text-xs text-red-500 hover:underline font-medium"
                        >
                          Reject Report
                        </button>
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
