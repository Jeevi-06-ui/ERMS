"use client";

import { useState, useEffect } from "react";
import { Bell, Search, Menu, Moon, Sun } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "next-themes";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";

export function Header() {
  const { user, role } = useAuth();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  return (
    <header className="h-20 flex-shrink-0 border-b border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-md flex items-center justify-between px-8 relative z-10">
      
      {/* Mobile Menu Button - Hidden on Desktop */}
      <button className="md:hidden p-2 text-[var(--muted)] hover:text-[var(--foreground)]">
        <Menu className="w-6 h-6" />
      </button>

      {/* Global Search */}
      <div className="hidden md:flex items-center w-full max-w-md relative group">
        <Search className="w-4 h-4 text-[var(--muted)] absolute left-4 group-focus-within:text-[var(--accent)] transition-colors" />
        <input 
          type="text" 
          placeholder="Search interns, projects, tasks..." 
          className="w-full bg-[var(--surface-hover)] border border-[var(--glass-border)] focus:border-[rgba(74,141,255,0.3)] rounded-full py-2.5 pl-11 pr-4 text-sm text-[var(--foreground)] placeholder-[var(--muted)] outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.05)]"
        />
      </div>

      {/* Right Side Actions */}
      <div className="flex items-center gap-6 ml-auto">
        {/* Theme Toggle */}
        {mounted && (
          <button 
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        )}

        <button className="relative p-2 text-[var(--muted)] hover:text-[var(--foreground)] transition-colors group">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full shadow-[0_0_8px_rgba(239,68,68,0.8)] border border-[rgba(10,16,37,1)]" />
        </button>

        <div className="h-8 w-[1px] bg-white/10" />

        <div className="flex items-center gap-3 cursor-pointer group">
          <div className="flex flex-col items-end hidden sm:flex">
            <span className="text-sm font-medium text-[var(--foreground)] group-hover:text-[var(--accent-soft)] transition-colors">
              {user?.email?.split('@')[0] || "Super Admin"}
            </span>
            <span className="text-xs text-[var(--accent)] uppercase tracking-wider font-semibold">
              {role || "Super Admin"}
            </span>
          </div>
          
          {/* Avatar */}
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--accent)] to-[var(--accent-2)] p-[2px] shadow-[0_0_15px_rgba(74,141,255,0.3)]">
            <div className="w-full h-full rounded-full bg-[var(--background)] flex items-center justify-center overflow-hidden">
              <span className="text-[var(--foreground)] font-bold text-sm">
                {(user?.email?.[0] || "S").toUpperCase()}
              </span>
            </div>
          </div>
          
          {/* Temporary Logout Button for Development */}
          <button onClick={handleLogout} className="ml-2 text-xs text-[var(--muted)] hover:text-red-400">
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
