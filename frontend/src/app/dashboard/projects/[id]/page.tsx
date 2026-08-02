"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { auth } from "@/lib/firebase";
import { API_BASE_URL } from "@/lib/config";
import { ArrowLeft, Loader2, Plus, GripVertical } from "lucide-react";
import Link from "next/link";
import { DndContext, useDraggable, useDroppable, DragEndEvent, pointerWithin } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

// --- Types ---
interface Subtask {
  _id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'review' | 'done';
  assignedTo?: { name: string; email: string };
  createdBy?: { name: string };
}

interface Project {
  _id: string;
  title: string;
  description: string;
  status: string;
}

// --- Draggable Task Card ---
function TaskCard({ task }: { task: Subtask }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task._id,
    data: { status: task.status }
  });

  const style = transform ? {
    transform: CSS.Translate.toString(transform),
    zIndex: isDragging ? 999 : 1,
    opacity: isDragging ? 0.8 : 1,
  } : undefined;

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      {...listeners} 
      {...attributes}
      className="bg-[var(--surface-strong)] p-4 rounded-xl border border-[var(--glass-border)] shadow-sm hover:border-[var(--accent)] transition-colors group cursor-grab active:cursor-grabbing flex gap-3 relative touch-none"
    >
      <div className="mt-1 text-[var(--muted)] opacity-50 group-hover:opacity-100 transition-opacity">
        <GripVertical className="w-4 h-4" />
      </div>
      <div>
        <h4 className="font-bold text-sm text-[var(--foreground)] mb-1">{task.title}</h4>
        {task.description && <p className="text-xs text-[var(--muted)] line-clamp-2 mb-3">{task.description}</p>}
        {task.assignedTo && (
          <div className="flex items-center gap-1.5 mt-2">
            <div className="w-5 h-5 rounded-full bg-[var(--accent)] flex items-center justify-center text-[8px] font-bold text-white">
              {task.assignedTo.name.charAt(0).toUpperCase()}
            </div>
            <span className="text-xs text-[var(--muted)]">{task.assignedTo.name}</span>
          </div>
        )}
      </div>
    </div>
  );
}

// --- Droppable Column ---
function KanbanColumn({ id, title, tasks }: { id: string, title: string, tasks: Subtask[] }) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div 
      ref={setNodeRef}
      className={`flex flex-col bg-[var(--surface-hover)] rounded-2xl p-4 border transition-colors min-h-[500px] ${isOver ? 'border-[var(--accent)] bg-[rgba(74,141,255,0.05)]' : 'border-[var(--glass-border)]'}`}
    >
      <div className="flex justify-between items-center mb-4 px-2">
        <h3 className="font-display font-bold text-sm uppercase tracking-wider text-[var(--foreground)]">{title}</h3>
        <span className="px-2 py-0.5 rounded-full bg-[var(--glass-bg)] border border-[var(--glass-border)] text-xs font-bold text-[var(--muted)]">
          {tasks.length}
        </span>
      </div>
      <div className="flex-1 flex flex-col gap-3">
        {tasks.map(task => <TaskCard key={task._id} task={task} />)}
      </div>
    </div>
  );
}

export default function ProjectBoardPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const { role } = useAuth();

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Subtask[]>([]);
  const [loading, setLoading] = useState(true);

  // New Task Form
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");

  const fetchData = async () => {
    try {
      const token = await auth.currentUser?.getIdToken();
      
      // Fetch Project Details (We'll use a hack to get it from the projects list for now, or you can build a specific GET /api/projects/:id)
      const projRes = await fetch(`${API_BASE_URL}/api/projects`, { headers: { Authorization: `Bearer ${token}` } });
      const projs = await projRes.json();
      const p = projs.find((p: any) => p._id === projectId);
      if (p) setProject(p);

      // Fetch Subtasks
      const taskRes = await fetch(`${API_BASE_URL}/api/projects/${projectId}/subtasks`, { headers: { Authorization: `Bearer ${token}` } });
      if (taskRes.ok) {
        setTasks(await taskRes.json());
      }
    } catch (error) {
      console.error("Failed to load project board", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [projectId]);

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id as string;
    const newStatus = over.id as Subtask['status'];
    const task = tasks.find(t => t._id === taskId);

    if (task && task.status !== newStatus) {
      // Optimistic update
      setTasks(tasks.map(t => t._id === taskId ? { ...t, status: newStatus } : t));

      // Persist to DB
      try {
        const token = await auth.currentUser?.getIdToken();
        await fetch(`${API_BASE_URL}/api/subtasks/${taskId}/status`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status: newStatus })
        });
      } catch (err) {
        console.error("Failed to update status", err);
        // Revert on failure
        fetchData();
      }
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle) return;

    try {
      const token = await auth.currentUser?.getIdToken();
      const res = await fetch(`${API_BASE_URL}/api/projects/${projectId}/subtasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ title: newTaskTitle, description: newTaskDesc })
      });
      if (res.ok) {
        setIsAdding(false);
        setNewTaskTitle("");
        setNewTaskDesc("");
        fetchData();
      }
    } catch (err) {
      console.error("Failed to create task", err);
    }
  };

  if (loading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-[var(--accent)] animate-spin" /></div>;
  }

  if (!project) {
    return <div className="text-center py-20 text-[var(--muted)]">Project not found</div>;
  }

  const columns = [
    { id: 'todo', title: 'To Do' },
    { id: 'in-progress', title: 'In Progress' },
    { id: 'review', title: 'In Review' },
    { id: 'done', title: 'Completed' }
  ];

  return (
    <div className="animate-fade-in-up flex-1 flex flex-col min-h-0">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/dashboard/projects" className="p-2 bg-[var(--surface-hover)] rounded-xl hover:bg-[var(--glass-bg)] border border-[var(--glass-border)] transition-colors">
          <ArrowLeft className="w-5 h-5 text-[var(--foreground)]" />
        </Link>
        <div>
          <h1 className="text-3xl font-display font-bold text-[var(--foreground)] leading-tight">{project.title}</h1>
          <p className="text-[var(--muted)]">{project.description}</p>
        </div>
      </div>

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
          Kanban Board
        </h2>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 bg-[var(--glass-bg)] border border-[var(--glass-border)] hover:border-[var(--accent)] text-[var(--foreground)] px-4 py-2 rounded-xl text-sm font-medium transition-all"
        >
          <Plus className="w-4 h-4" /> Add Task
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleCreateTask} className="mb-6 p-4 glass-strong rounded-2xl border border-[var(--accent)] flex gap-4 items-start animate-fade-in-up">
          <div className="flex-1 space-y-3">
            <input 
              autoFocus
              type="text" 
              placeholder="Task Title..." 
              required
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className="w-full bg-transparent border-b border-[var(--glass-border)] pb-2 text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] text-lg font-bold"
            />
            <input 
              type="text" 
              placeholder="Description (Optional)..." 
              value={newTaskDesc}
              onChange={(e) => setNewTaskDesc(e.target.value)}
              className="w-full bg-transparent border-none text-[var(--muted)] focus:outline-none text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setIsAdding(false)} className="px-4 py-2 rounded-xl border border-[var(--glass-border)] text-[var(--foreground)] hover:bg-[var(--surface-hover)] text-sm font-medium transition-colors">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-[var(--accent)] text-white rounded-xl text-sm font-medium hover:bg-[var(--accent-soft)] transition-colors shadow-lg shadow-[rgba(74,141,255,0.2)]">Create</button>
          </div>
        </form>
      )}

      <div className="flex-1 overflow-x-auto pb-4">
        <DndContext onDragEnd={handleDragEnd} collisionDetection={pointerWithin}>
          <div className="flex gap-6 min-w-max">
            {columns.map(col => (
              <div key={col.id} className="w-[320px] shrink-0">
                <KanbanColumn 
                  id={col.id} 
                  title={col.title} 
                  tasks={tasks.filter(t => t.status === col.id)} 
                />
              </div>
            ))}
          </div>
        </DndContext>
      </div>
    </div>
  );
}
