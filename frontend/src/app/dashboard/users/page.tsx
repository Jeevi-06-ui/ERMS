"use client";

import { useState, useEffect } from "react";
import { UserPlus, Search, MoreVertical, Loader2 } from "lucide-react";
import { AddUserModal } from "@/components/dashboard/AddUserModal";
import { auth } from "@/lib/firebase";
import { API_BASE_URL } from "@/lib/config";

interface UserData {
  _id: string;
  name: string;
  email: string;
  role: string;
  status: string;
}

export default function UsersPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingRoleUserId, setEditingRoleUserId] = useState<string | null>(null);

  const handleEditRole = async (userId: string, newRole: string) => {
    try {
      const token = await auth.currentUser?.getIdToken();
      const response = await fetch(`${API_BASE_URL}/api/users/${userId}/role`, {
        method: 'PATCH',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ role: newRole })
      });
      if (response.ok) {
        const data = await response.json();
        setUsers(users.map(u => u._id === userId ? { ...u, role: data.user.role } : u));
        setEditingRoleUserId(null);
      } else {
        const errData = await response.json();
        alert(errData.message || "Failed to update role");
        setEditingRoleUserId(null);
      }
    } catch (error) {
      console.error("Failed to update role", error);
      alert("Failed to update role");
      setEditingRoleUserId(null);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user? This cannot be undone.")) return;
    
    try {
      const token = await auth.currentUser?.getIdToken();
      const response = await fetch(`${API_BASE_URL}/api/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        setUsers(users.filter(u => u._id !== userId));
      } else {
        const data = await response.json();
        alert(data.message || "Failed to delete user");
      }
    } catch (error) {
      console.error("Failed to delete user", error);
      alert("Failed to delete user");
    }
  };

  const fetchUsers = async () => {
    try {
      const token = await auth.currentUser?.getIdToken();
      const response = await fetch(`${API_BASE_URL}/api/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error("Failed to fetch users", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="animate-fade-in-up">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-[var(--foreground)] mb-2">User Directory</h1>
          <p className="text-[var(--muted)]">Manage your organization's staff, mentors, and interns.</p>
        </div>
        
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-[var(--accent)] hover:bg-[var(--accent-soft)] text-[var(--foreground)] px-5 py-2.5 rounded-xl text-sm font-medium transition-all shadow-[0_0_20px_rgba(74,141,255,0.3)] hover:shadow-[0_0_25px_rgba(74,141,255,0.5)]"
        >
          <UserPlus className="w-4 h-4" /> Add User
        </button>
      </div>

      <div className="glass-strong rounded-3xl border border-[var(--glass-border)] overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-[var(--glass-border)] flex items-center justify-between bg-[var(--surface-hover)]">
          <div className="relative w-72">
            <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search users..." 
              className="w-full bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-lg pl-9 pr-4 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div className="flex gap-2">
            <select className="bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-lg px-4 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] appearance-none">
              <option value="all">All Roles</option>
              <option value="intern">Interns</option>
              <option value="hr">HR</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--glass-border)] text-[var(--muted)] text-sm uppercase tracking-wider">
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Email</th>
                <th className="px-6 py-4 font-medium">Role</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <Loader2 className="w-6 h-6 text-[var(--accent)] animate-spin mx-auto" />
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-[var(--muted)]">
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user._id} className="hover:bg-[var(--surface-hover)] transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--accent)] to-purple-500 flex items-center justify-center text-[var(--foreground)] text-xs font-bold">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-[var(--foreground)] group-hover:text-[var(--accent-soft)] transition-colors">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-[var(--muted)]">{user.email}</td>
                    <td className="px-6 py-4">
                      {editingRoleUserId === user._id ? (
                        <select 
                          className="bg-[var(--surface-hover)] border border-[var(--border)] rounded text-xs p-1 text-[var(--foreground)] outline-none"
                          defaultValue={user.role}
                          onChange={(e) => handleEditRole(user._id, e.target.value)}
                          onBlur={() => setEditingRoleUserId(null)}
                          autoFocus
                        >
                          <option value="super_admin">Super Admin</option>
                          <option value="hr">HR</option>
                          <option value="mentor">Mentor</option>
                          <option value="employee">Employee</option>
                          <option value="intern">Intern</option>
                        </select>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20">
                          {user.role}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium bg-green-500/10 text-green-400 border border-green-500/20`}>
                        {user.status || 'Active'}
                      </span>
                    </td>
                    <td className="p-4 relative">
                      <div className="flex justify-end group/action">
                        <button className="p-2 hover:bg-[var(--surface-hover)] rounded-lg transition-colors text-[var(--muted)] hover:text-[var(--foreground)]">
                          <MoreVertical className="w-5 h-5" />
                        </button>
                        {/* Hover Actions Menu */}
                        <div className="absolute right-10 top-1/2 -translate-y-1/2 opacity-0 invisible group-hover/action:opacity-100 group-hover/action:visible transition-all bg-[var(--surface)] border border-[var(--glass-border)] rounded-xl shadow-xl flex flex-col z-10 py-1">
                          <button 
                            onClick={() => setEditingRoleUserId(user._id)}
                            className="px-4 py-2 text-sm text-left hover:bg-[var(--surface-hover)] transition-colors whitespace-nowrap"
                          >
                            Edit Role
                          </button>
                          <button 
                            onClick={() => handleDeleteUser(user._id)}
                            className="px-4 py-2 text-sm text-left hover:bg-red-500/10 text-red-400 transition-colors whitespace-nowrap"
                          >
                            Delete User
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AddUserModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchUsers}
      />
    </div>
  );
}
