"use client";

import { useState, useEffect } from "react";
import { Briefcase, Search, MoreVertical, Loader2, Calendar, User as UserIcon, CheckCircle2 } from "lucide-react";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { AddProjectModal } from "@/components/dashboard/AddProjectModal";
import { API_BASE_URL } from "@/lib/config";
import Link from "next/link";

interface ProjectData {
  _id: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  deadline?: string;
  createdBy: {
    _id: string;
    name: string;
    email: string;
  };
  members: {
    _id: string;
    name: string;
  }[];
  completedBy: {
    _id: string;
    name: string;
  }[];
}

export default function ProjectsPage() {
  const { role, dbUser } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [loading, setLoading] = useState(true);
  const [completingId, setCompletingId] = useState<string | null>(null);

  const fetchProjects = async () => {
    try {
      const token = await auth.currentUser?.getIdToken();
      const response = await fetch(`${API_BASE_URL}/api/projects`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setProjects(data);
      }
    } catch (error) {
      console.error("Failed to fetch projects", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleComplete = async (projectId: string) => {
    setCompletingId(projectId);
    try {
      const token = await auth.currentUser?.getIdToken();
      const response = await fetch(`${API_BASE_URL}/api/projects/${projectId}/complete`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        // Refetch to get the updated status and completedBy array
        fetchProjects();
      }
    } catch (error) {
      console.error("Failed to complete project", error);
    } finally {
      setCompletingId(null);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-400 bg-red-500/10 border-red-500/20';
      case 'medium': return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
      case 'low': return 'text-green-400 bg-green-500/10 border-green-500/20';
      default: return 'text-[var(--muted)] bg-[var(--surface-hover)] border-[var(--glass-border)]';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      case 'completed': return 'text-green-400 bg-green-500/10 border-green-500/20';
      case 'planning': return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
      case 'on_hold': return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
      default: return 'text-[var(--muted)] bg-[var(--surface-hover)] border-[var(--glass-border)]';
    }
  };

  return (
    <div className="animate-fade-in-up">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-[var(--foreground)] mb-2">Projects</h1>
          <p className="text-[var(--muted)]">Manage and track all company projects and tasks.</p>
        </div>
        
        {(role === 'super_admin' || role === 'hr') && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-[var(--accent)] hover:bg-[var(--accent-soft)] text-[var(--foreground)] px-5 py-2.5 rounded-xl text-sm font-medium transition-all shadow-[0_0_20px_rgba(74,141,255,0.3)] hover:shadow-[0_0_25px_rgba(74,141,255,0.5)]"
          >
            <Briefcase className="w-4 h-4" /> New Project
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="flex gap-4 mb-8">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Search projects..." 
            className="w-full bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
          />
        </div>
        <select className="bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-xl px-4 py-2.5 text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] appearance-none min-w-[150px]">
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="planning">Planning</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 text-[var(--accent)] animate-spin" />
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-20 glass-strong rounded-3xl border border-[var(--glass-border)]">
          <Briefcase className="w-12 h-12 text-[var(--muted)] mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-bold text-[var(--foreground)] mb-2">No Projects Yet</h3>
          <p className="text-[var(--muted)] max-w-sm mx-auto mb-6">Create your first project to start assigning tasks to interns and employees.</p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-white/10 hover:bg-white/20 text-[var(--foreground)] px-6 py-2.5 rounded-xl text-sm font-medium transition-colors"
          >
            Create First Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {projects.map((project) => (
            <Link href={`/dashboard/projects/${project._id}`} key={project._id}>
              <div className="glass-strong rounded-2xl border border-[var(--glass-border)] p-6 hover:border-[var(--accent)] transition-all card-sheen group h-full flex flex-col cursor-pointer">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-2">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border uppercase tracking-wider ${getStatusColor(project.status)}`}>
                      {project.status.replace('_', ' ')}
                    </span>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border uppercase tracking-wider ${getPriorityColor(project.priority)}`}>
                      {project.priority}
                    </span>
                  </div>
                  <button className="text-[var(--muted)] hover:text-[var(--foreground)] transition-colors" onClick={(e) => e.preventDefault()}>
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>
                
                <h3 className="text-xl font-bold text-[var(--foreground)] mb-2 group-hover:text-[var(--accent-soft)] transition-colors line-clamp-1">
                  {project.title}
                </h3>
                <p className="text-[var(--muted)] text-sm mb-4 line-clamp-2 min-h-[40px] flex-1">
                  {project.description}
                </p>

              {/* Multi-User Completion Progress */}
              {(project.members?.length > 0 && project.status !== 'completed') && (
                <div className="mb-6">
                  <div className="flex justify-between text-xs text-[var(--muted)] mb-2">
                    <span>Team Progress</span>
                    <span>{project.completedBy?.length || 0} / {project.members?.length} completed</span>
                  </div>
                  <div className="w-full bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-full h-1.5">
                    <div 
                      className="bg-[var(--accent)] h-1.5 rounded-full transition-all" 
                      style={{ width: `${Math.min(100, ((project.completedBy?.length || 0) / project.members?.length) * 100)}%` }}
                    />
                  </div>
                  
                  {/* Mark Complete Button for Assigned Users */}
                  {project.members.some(m => m._id === dbUser?._id) && !project.completedBy?.some(cb => cb._id === dbUser?._id) && (
                    <button 
                      onClick={() => handleComplete(project._id)}
                      disabled={completingId === project._id}
                      className="w-full mt-4 flex items-center justify-center gap-2 bg-[var(--glass-bg)] hover:bg-[rgba(74,141,255,0.1)] border border-[var(--glass-border)] hover:border-[rgba(74,141,255,0.3)] text-[var(--foreground)] px-4 py-2 rounded-xl text-sm font-medium transition-all"
                    >
                      {completingId === project._id ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" />
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-[var(--accent)]" /> Mark My Part Complete
                        </>
                      )}
                    </button>
                  )}
                  {project.completedBy?.some(cb => cb._id === dbUser?._id) && (
                    <div className="w-full mt-4 flex items-center justify-center gap-2 bg-green-500/10 border border-green-500/20 text-green-400 px-4 py-2 rounded-xl text-sm font-medium">
                      <CheckCircle2 className="w-4 h-4" /> You completed this
                    </div>
                  )}
                </div>
              )}

                <div className="pt-4 mt-auto border-t border-[var(--glass-border)] flex items-center justify-between text-sm text-[var(--muted)]">
                  <div className="flex items-center gap-1.5">
                    <UserIcon className="w-4 h-4" />
                    <span>{project.createdBy?.name || 'Unknown'}</span>
                  </div>
                  {project.deadline && (
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(project.deadline).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <AddProjectModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchProjects}
      />
    </div>
  );
}
