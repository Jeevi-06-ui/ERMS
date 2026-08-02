"use client";

import { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import { auth } from "@/lib/firebase";
import { API_BASE_URL } from "@/lib/config";

interface AddProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddProjectModal({ isOpen, onClose, onSuccess }: AddProjectModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [status, setStatus] = useState("planning");
  const [deadline, setDeadline] = useState("");
  const [members, setMembers] = useState<string[]>([]);
  const [availableUsers, setAvailableUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      fetchUsers();
    }
  }, [isOpen]);

  const fetchUsers = async () => {
    try {
      const token = await auth.currentUser?.getIdToken();
      // Fetch interns and employees
      const resInterns = await fetch(`${API_BASE_URL}/api/users?role=intern`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const resEmp = await fetch(`${API_BASE_URL}/api/users?role=employee`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      let usersList: any[] = [];
      if (resInterns.ok) usersList = [...usersList, ...(await resInterns.json())];
      if (resEmp.ok) usersList = [...usersList, ...(await resEmp.json())];
      
      setAvailableUsers(usersList);
    } catch (err) {
      console.error("Failed to fetch users for project assignment", err);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const token = await auth.currentUser?.getIdToken();
      
      const response = await fetch(`${API_BASE_URL}/api/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ 
          title, 
          description, 
          priority, 
          status, 
          deadline: deadline || null,
          members
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create project");
      }

      onSuccess();
      onClose();
      setTitle("");
      setDescription("");
      setPriority("medium");
      setStatus("planning");
      setDeadline("");
      setMembers([]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-[var(--surface)] border border-[var(--glass-border)] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-fade-in-up max-h-[90vh] overflow-y-auto custom-scrollbar">
        <div className="flex justify-between items-center p-6 border-b border-[var(--glass-border)] sticky top-0 bg-[var(--surface)] z-10">
          <h2 className="text-xl font-bold text-[var(--foreground)]">Create New Project</h2>
          <button onClick={onClose} className="text-[var(--muted)] hover:text-[var(--foreground)] transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-[var(--muted)] mb-1">Project Title</label>
            <input 
              type="text" 
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-xl px-4 py-2.5 text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] transition-colors"
              placeholder="e.g. Website Redesign Q3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--muted)] mb-1">Description</label>
            <textarea 
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-xl px-4 py-2.5 text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] transition-colors resize-none"
              placeholder="What are the goals of this project?"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--muted)] mb-1">Priority</label>
              <select 
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-xl px-4 py-2.5 text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] transition-colors appearance-none"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--muted)] mb-1">Status</label>
              <select 
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-xl px-4 py-2.5 text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] transition-colors appearance-none"
              >
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="on_hold">On Hold</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--muted)] mb-1">Deadline (Optional)</label>
              <input 
                type="date" 
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-xl px-4 py-2.5 text-[var(--muted)] focus:text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--muted)] mb-1">Assign Members</label>
              <select 
                multiple
                value={members}
                onChange={(e) => {
                  const options = Array.from(e.target.selectedOptions, option => option.value);
                  setMembers(options);
                }}
                className="w-full bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-xl px-4 py-2.5 text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] transition-colors h-[46px] custom-scrollbar"
              >
                {availableUsers.map(u => (
                  <option key={u._id} value={u._id} className="py-1">
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-[var(--muted)] mt-1">Hold Ctrl/Cmd to select multiple</p>
            </div>
          </div>

          <div className="pt-4 flex gap-3 sticky bottom-0 bg-[var(--surface)]">
            <button 
              type="button" 
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl border border-[var(--glass-border)] text-[var(--foreground)] hover:bg-[var(--surface-hover)] transition-colors font-medium"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading}
              className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--foreground)] hover:bg-[var(--accent-soft)] transition-colors font-medium flex justify-center items-center disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create Project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
