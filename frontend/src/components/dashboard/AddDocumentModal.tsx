"use client";

import { useState, useEffect } from "react";
import { X, Loader2, UploadCloud, FileType } from "lucide-react";
import { auth } from "@/lib/firebase";
import { API_BASE_URL } from "@/lib/config";

interface AddDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddDocumentModal({ isOpen, onClose, onSuccess }: AddDocumentModalProps) {
  const [users, setUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const [file, setFile] = useState<File | null>(null);
  const [userId, setUserId] = useState("");
  const [type, setType] = useState("offer_letter");
  const [fileName, setFileName] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      fetchUsers();
    } else {
      // Reset state
      setFile(null);
      setUserId("");
      setType("offer_letter");
      setFileName("");
      setError("");
    }
  }, [isOpen]);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const token = await auth.currentUser?.getIdToken();
      const response = await fetch(`${API_BASE_URL}/api/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        // Filter out super admins if needed, or show all
        setUsers(data);
      }
    } catch (err) {
      console.error("Failed to fetch users", err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      if (!fileName) {
        setFileName(selected.name);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !userId || !fileName || !type) {
      setError("Please fill all required fields and select a file.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = await auth.currentUser?.getIdToken();
      
      const formData = new FormData();
      formData.append("file", file);
      formData.append("userId", userId);
      formData.append("type", type);
      formData.append("fileName", fileName);

      const response = await fetch(`${API_BASE_URL}/api/documents/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to upload document");
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[var(--surface-strong)] border border-[var(--glass-border)] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-fade-in-up">
        <div className="flex justify-between items-center p-6 border-b border-[var(--glass-border)] bg-[var(--surface-strong)]">
          <h2 className="text-xl font-bold text-[var(--foreground)] font-display">Upload Document</h2>
          <button 
            onClick={onClose}
            className="p-2 text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-hover)] rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="space-y-4">
            {/* File Upload Zone */}
            <div className="relative">
              <input 
                type="file" 
                id="file-upload"
                onChange={handleFileChange}
                className="hidden"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              />
              <label 
                htmlFor="file-upload" 
                className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-[var(--glass-border)] hover:border-[var(--accent)] bg-[var(--glass-bg)] hover:bg-[var(--surface-hover)] rounded-xl cursor-pointer transition-all"
              >
                {file ? (
                  <div className="flex flex-col items-center text-center p-4">
                    <FileType className="w-8 h-8 text-[var(--accent)] mb-2" />
                    <span className="text-sm font-medium text-[var(--foreground)] truncate max-w-[200px]">{file.name}</span>
                    <span className="text-xs text-[var(--muted)] mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <UploadCloud className="w-8 h-8 text-[var(--muted)] mb-2 group-hover:text-[var(--accent)] transition-colors" />
                    <span className="text-sm text-[var(--muted)]">Click to browse files</span>
                    <span className="text-xs text-[var(--muted)] opacity-70 mt-1">PDF, DOC, JPG (max 10MB)</span>
                  </div>
                )}
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mb-2">Display Name</label>
              <input 
                type="text" 
                required
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="e.g. Offer Letter - John Doe"
                className="w-full bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-xl px-4 py-2.5 text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] transition-colors"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mb-2">Document Type</label>
                <select 
                  required
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-xl px-4 py-2.5 text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] transition-colors appearance-none"
                >
                  <option value="offer_letter">Offer Letter</option>
                  <option value="certificate">Certificate</option>
                  <option value="project_plan">Project Plan</option>
                  <option value="resume">Resume</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mb-2">Assign To</label>
                <select 
                  required
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  disabled={loadingUsers}
                  className="w-full bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-xl px-4 py-2.5 text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] transition-colors appearance-none"
                >
                  <option value="">Select User...</option>
                  {users.map(u => (
                    <option key={u._id} value={u._id}>{u.name} ({u.role})</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl border border-[var(--glass-border)] text-[var(--foreground)] hover:bg-[var(--surface-hover)] transition-colors font-medium"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={loading || !file || !userId || !fileName}
              className="flex-1 px-4 py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-soft)] text-white rounded-xl font-medium transition-colors shadow-lg shadow-[rgba(74,141,255,0.2)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Upload Document"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
