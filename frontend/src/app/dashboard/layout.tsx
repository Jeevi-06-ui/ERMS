"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Header } from "@/components/dashboard/Header";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-[var(--glass-border)] border-t-[var(--accent)] animate-spin" />
      </div>
    );
  }

  if (!user) return null; // Prevent flash of content before redirect

  return (
    <div className="flex h-screen bg-[var(--background)] overflow-hidden text-[var(--foreground)] relative">
      {/* Background glowing effects for the entire dashboard */}
      <div className="absolute inset-x-0 top-0 h-[58rem] bg-[radial-gradient(circle_at_top,var(--glass-border)_0%,transparent_38%),radial-gradient(circle_at_15%_22%,rgba(74,141,255,0.08),transparent_28%)] pointer-events-none z-0" />
      
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <Header />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar flex flex-col min-h-0">
          <div className="w-full flex-1 flex flex-col min-h-0">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
