"use client";

import { useState, useEffect } from "react";
import { Folder, File, Upload, Trash2, Search, FileText, Download, CheckCircle2 } from "lucide-react";
import { getAuth } from "firebase/auth";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/lib/config";

export default function DocumentsPage() {
  const { role } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [docType, setDocType] = useState("other");
  const [assigneeId, setAssigneeId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const canUpload = role === 'super_admin' || role === 'hr';

  useEffect(() => {
    fetchDocuments();
    // In a real scenario we'd get the actual user role from Context
  }, []);

  const fetchDocuments = async () => {
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) return;
      const token = await user.getIdToken();

      const res = await fetch(`${API_BASE_URL}/api/documents`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setDocuments(data);
      }
      
      // Also fetch users for the assignment dropdown
      const usersRes = await fetch(`${API_BASE_URL}/api/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData);
      }
    } catch (err) {
      console.error("Failed to fetch docs", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploading(true);
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) return;
      const token = await user.getIdToken();

      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("type", docType);
      formData.append("fileName", selectedFile.name);
      if (assigneeId) {
        formData.append("userId", assigneeId);
      }

      const res = await fetch(`${API_BASE_URL}/api/documents/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });

      if (res.ok) {
        setSelectedFile(null);
        fetchDocuments();
      }
    } catch (err) {
      console.error("Upload failed", err);
    } finally {
      setUploading(false);
    }
  };

  const filteredDocs = documents.filter((d: any) => 
    d.fileName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    d.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--foreground)]">Company Documents</h1>
          <p className="text-[var(--muted)] text-sm">Secure storage for Offer Letters, IDs, and Reports</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input 
              type="text" 
              placeholder="Search documents..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 bg-[var(--surface)] border border-[var(--border)] rounded text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Upload Panel (Visible only to Admin and HR) */}
        {canUpload && (
          <div className="lg:col-span-1 bg-[var(--surface)] p-6 rounded-[0.5rem] border border-[var(--border)] shadow-sm h-fit sticky top-6">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5 text-[var(--accent)]" /> Upload New
            </h2>
            <form onSubmit={handleUpload} className="space-y-4">
              
              {/* Interactive Drag & Drop Zone */}
              <div 
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    setSelectedFile(e.dataTransfer.files[0]);
                  }
                }}
                className={`border-2 border-dashed rounded-lg p-6 text-center transition-all cursor-pointer relative ${
                  isDragging ? 'border-[var(--accent)] bg-[var(--accent-soft)] scale-[1.02]' : 'border-[var(--border)] hover:bg-[var(--surface-hover)] hover:border-[var(--accent)]'
                }`}
              >
                <input 
                  type="file" 
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                {selectedFile ? (
                  <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="flex flex-col items-center gap-2 text-[var(--accent)]">
                    <CheckCircle2 className="w-8 h-8" />
                    <span className="text-sm font-medium truncate w-full px-2">{selectedFile.name}</span>
                  </motion.div>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-[var(--muted)] pointer-events-none">
                    <File className={`w-8 h-8 transition-transform duration-300 ${isDragging ? 'scale-110 text-[var(--accent)]' : 'opacity-50'}`} />
                    <span className="text-sm">{isDragging ? 'Drop file here!' : 'Click or drag file here'}</span>
                  </div>
                )}
              </div>
              
              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--muted)]">Document Type</label>
                <select 
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="w-full p-2 bg-[var(--background)] border border-[var(--border)] rounded text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                >
                  <option value="offer_letter">Offer Letter</option>
                  <option value="certificate">Certificate</option>
                  <option value="resume">Resume</option>
                  <option value="report">Report</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--muted)]">Assign To (Optional)</label>
                <select 
                  value={assigneeId}
                  onChange={(e) => setAssigneeId(e.target.value)}
                  className="w-full p-2 bg-[var(--background)] border border-[var(--border)] rounded text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                >
                  <option value="">Self (Me)</option>
                  {users.map(u => (
                    <option key={u._id} value={u._id}>{u.name} ({u.role.replace('_', ' ')})</option>
                  ))}
                </select>
              </div>

              <button 
                type="submit" 
                disabled={!selectedFile || uploading}
                className="w-full bg-[var(--accent)] text-white py-2 rounded text-sm font-medium hover:bg-[var(--accent-soft)] transition-colors disabled:opacity-50"
              >
                {uploading ? "Uploading..." : "Upload Document"}
              </button>
            </form>
          </div>
        )}

        {/* Documents Grid */}
        <div className={canUpload ? "lg:col-span-3" : "lg:col-span-4"}>
          {loading ? (
            <div className="text-center text-[var(--muted)] py-12">Loading documents...</div>
          ) : filteredDocs.length === 0 ? (
            <div className="bg-[var(--surface)] p-12 rounded-[0.5rem] border border-[var(--border)] text-center">
              <Folder className="w-12 h-12 text-[var(--muted)] mx-auto mb-3 opacity-20" />
              <h3 className="text-lg font-medium text-[var(--foreground)]">No documents found</h3>
              <p className="text-[var(--muted)] text-sm mt-1">
                {canUpload ? "Upload a document to see it here." : "No documents have been assigned to your profile yet."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              <AnimatePresence>
                {filteredDocs.map((doc: any, i: number) => (
                  <motion.div 
                    key={doc._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-[var(--surface)] border border-[var(--border)] rounded-[0.5rem] p-4 hover:shadow-md transition-shadow group"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-10 h-10 rounded bg-[var(--accent-2-soft)] flex items-center justify-center">
                        <FileText className="w-5 h-5 text-[var(--accent)]" />
                      </div>
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="p-1.5 hover:bg-[var(--surface-hover)] rounded text-[var(--muted)] hover:text-[var(--accent)]">
                          <Download className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                    <h3 className="font-medium text-[var(--foreground)] text-sm truncate" title={doc.fileName}>{doc.fileName}</h3>
                    <div className="flex items-center justify-between mt-4 text-xs text-[var(--muted)]">
                      <span className="capitalize bg-[var(--surface-hover)] px-2 py-0.5 rounded">{doc.type.replace('_', ' ')}</span>
                      <div className="text-right">
                        {doc.userId?.name && <div className="font-medium text-[var(--foreground)]">{doc.userId.name}</div>}
                        <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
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
