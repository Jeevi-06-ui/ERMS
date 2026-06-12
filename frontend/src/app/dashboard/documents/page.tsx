"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { FileText, Search, Plus, Loader2, Download, Trash2, FileType } from "lucide-react";
import { auth } from "@/lib/firebase";
import { AddDocumentModal } from "@/components/dashboard/AddDocumentModal";

export default function DocumentsPage() {
  const { role } = useAuth();
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const token = await auth.currentUser?.getIdToken();
      const response = await fetch("http://localhost:5000/api/documents", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setDocuments(data);
      }
    } catch (error) {
      console.error("Failed to fetch documents", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this document?")) return;
    
    try {
      const token = await auth.currentUser?.getIdToken();
      const response = await fetch(`http://localhost:5000/api/documents/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        setDocuments(docs => docs.filter(d => d._id !== id));
      }
    } catch (error) {
      console.error("Failed to delete document", error);
    }
  };

  const handleDownload = (fileUrl: string) => {
    // In production, you'd want to handle this securely.
    // For local dev, we can just open the express static URL in a new tab.
    window.open(`http://localhost:5000${fileUrl}`, "_blank");
  };

  const filteredDocs = documents.filter(doc => 
    doc.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (doc.userId?.name || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const canUpload = role === 'super_admin' || role === 'hr';

  return (
    <div className="animate-fade-in-up">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-[var(--foreground)] mb-2">Company Documents</h1>
          <p className="text-[var(--muted)]">
            {canUpload ? "Upload and assign secure documents to team members." : "Access your assigned offer letters, certificates, and plans."}
          </p>
        </div>
        
        {canUpload && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-[var(--accent)] hover:bg-[var(--accent-soft)] text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-all shadow-lg shadow-[rgba(74,141,255,0.2)] flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Upload Document
          </button>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--muted)] absolute left-4 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder={canUpload ? "Search by document name or assigned user..." : "Search your documents..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-xl pl-11 pr-4 py-2.5 text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] transition-colors"
          />
        </div>
      </div>

      <div className="glass-strong border border-[var(--glass-border)] rounded-2xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--glass-border)] bg-[var(--surface-hover)]/50">
              <th className="px-6 py-4 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Document Name</th>
              <th className="px-6 py-4 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Type</th>
              {canUpload && (
                <th className="px-6 py-4 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Assigned To</th>
              )}
              <th className="px-6 py-4 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Date Uploaded</th>
              <th className="px-6 py-4 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--glass-border)]">
            {loading ? (
              <tr>
                <td colSpan={canUpload ? 5 : 4} className="py-20 text-center">
                  <Loader2 className="w-8 h-8 text-[var(--accent)] animate-spin mx-auto" />
                </td>
              </tr>
            ) : filteredDocs.length === 0 ? (
              <tr>
                <td colSpan={canUpload ? 5 : 4} className="py-20 text-center text-[var(--muted)]">
                  <FileText className="w-12 h-12 mx-auto mb-4 opacity-50 text-[var(--accent)]" />
                  <p className="text-lg font-medium text-[var(--foreground)]">No documents found</p>
                  <p className="text-sm mt-1">{canUpload ? "Click 'Upload Document' to share files." : "You have no assigned documents."}</p>
                </td>
              </tr>
            ) : (
              filteredDocs.map((doc) => (
                <tr key={doc._id} className="hover:bg-[var(--surface-hover)] transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[var(--accent)]/10 flex items-center justify-center text-[var(--accent)]">
                        <FileType className="w-5 h-5" />
                      </div>
                      <span className="font-medium text-[var(--foreground)]">{doc.fileName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium border border-[var(--glass-border)] bg-[var(--surface-hover)] text-[var(--muted)] capitalize">
                      {doc.type.replace('_', ' ')}
                    </span>
                  </td>
                  {canUpload && (
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-[var(--foreground)]">{doc.userId?.name || 'Unknown User'}</span>
                        <span className="text-xs text-[var(--muted)]">{doc.userId?.email}</span>
                      </div>
                    </td>
                  )}
                  <td className="px-6 py-4 text-sm text-[var(--muted)]">
                    {new Date(doc.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleDownload(doc.fileUrl)}
                        className="p-2 text-[var(--accent)] hover:bg-[var(--accent)]/10 rounded-lg transition-colors flex items-center gap-1 text-sm font-medium"
                      >
                        <Download className="w-4 h-4" /> View
                      </button>
                      
                      {canUpload && (
                        <button 
                          onClick={() => handleDelete(doc._id)}
                          className="p-2 text-[var(--destructive)] hover:bg-[var(--destructive)]/10 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AddDocumentModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchDocuments}
      />
    </div>
  );
}
