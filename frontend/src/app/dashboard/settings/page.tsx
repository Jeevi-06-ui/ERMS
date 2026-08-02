"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "next-themes";
import { User, Shield, Moon, Sun, Bell, CheckCircle2, Lock } from "lucide-react";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function SettingsPage() {
  const { user, dbUser, role } = useAuth();
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<"profile" | "security" | "appearance" | "notifications">("profile");

  const [resetMessage, setResetMessage] = useState("");
  const [resetError, setResetError] = useState("");
  const [sendingReset, setSendingReset] = useState(false);

  const handlePasswordReset = async () => {
    if (!user?.email) return;
    setSendingReset(true);
    setResetMessage("");
    setResetError("");
    try {
      await sendPasswordResetEmail(auth, user.email);
      setResetMessage(`Password reset link sent to ${user.email}`);
    } catch (err: any) {
      setResetError(err.message || "Failed to send password reset link");
    } finally {
      setSendingReset(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-3xl font-display font-bold text-[var(--foreground)] mb-2">Settings</h1>
        <p className="text-[var(--muted)]">Manage your account preferences, security settings, and interface theme.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Navigation Tabs Sidebar */}
        <div className="glass-strong p-4 rounded-2xl border border-[var(--glass-border)] space-y-2 h-fit">
          <button
            onClick={() => setActiveTab("profile")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === "profile"
                ? "bg-[var(--accent)] text-white shadow-lg shadow-[rgba(74,141,255,0.25)]"
                : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
            }`}
          >
            <User className="w-4 h-4" /> Profile Details
          </button>
          <button
            onClick={() => setActiveTab("security")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === "security"
                ? "bg-[var(--accent)] text-white shadow-lg shadow-[rgba(74,141,255,0.25)]"
                : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
            }`}
          >
            <Lock className="w-4 h-4" /> Security & Password
          </button>
          <button
            onClick={() => setActiveTab("appearance")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === "appearance"
                ? "bg-[var(--accent)] text-white shadow-lg shadow-[rgba(74,141,255,0.25)]"
                : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
            }`}
          >
            {theme === "dark" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />} Appearance & Theme
          </button>
        </div>

        {/* Tab Content Panel */}
        <div className="lg:col-span-3 glass-strong p-8 rounded-3xl border border-[var(--glass-border)] min-h-[500px]">
          {activeTab === "profile" && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-[var(--foreground)] flex items-center gap-2">
                <User className="w-5 h-5 text-[var(--accent)]" /> Profile Information
              </h2>

              <div className="flex items-center gap-4 py-4 border-b border-[var(--glass-border)]">
                <div className="w-16 h-16 rounded-full bg-[var(--accent)] flex items-center justify-center text-white text-2xl font-bold">
                  {dbUser?.name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || "U"}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[var(--foreground)]">{dbUser?.name || "User"}</h3>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20 mt-1">
                    {role?.replace("_", " ") || "Member"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[var(--muted)] mb-2">Display Name</label>
                  <input
                    type="text"
                    disabled
                    value={dbUser?.name || ""}
                    className="w-full bg-[var(--surface-hover)] border border-[var(--glass-border)] rounded-xl px-4 py-2.5 text-sm text-[var(--foreground)] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[var(--muted)] mb-2">Email Address</label>
                  <input
                    type="email"
                    disabled
                    value={user?.email || ""}
                    className="w-full bg-[var(--surface-hover)] border border-[var(--glass-border)] rounded-xl px-4 py-2.5 text-sm text-[var(--foreground)] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[var(--muted)] mb-2">Department</label>
                  <input
                    type="text"
                    disabled
                    value={dbUser?.department || "General"}
                    className="w-full bg-[var(--surface-hover)] border border-[var(--glass-border)] rounded-xl px-4 py-2.5 text-sm text-[var(--foreground)] capitalize outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[var(--muted)] mb-2">Assigned Role</label>
                  <input
                    type="text"
                    disabled
                    value={role?.replace("_", " ") || "Member"}
                    className="w-full bg-[var(--surface-hover)] border border-[var(--glass-border)] rounded-xl px-4 py-2.5 text-sm text-[var(--foreground)] capitalize outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-[var(--foreground)] flex items-center gap-2">
                <Lock className="w-5 h-5 text-[var(--accent)]" /> Account Security
              </h2>

              <p className="text-sm text-[var(--muted)]">
                Manage your password and authentication settings. Click below to request a secure password reset link sent to your registered email address.
              </p>

              {resetMessage && (
                <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" /> {resetMessage}
                </div>
              )}

              {resetError && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                  {resetError}
                </div>
              )}

              <div className="p-6 rounded-2xl bg-[var(--surface-hover)] border border-[var(--glass-border)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <h4 className="font-bold text-sm text-[var(--foreground)]">Send Password Reset Email</h4>
                  <p className="text-xs text-[var(--muted)] mt-1">Receive a link to update your password via Firebase Authentication</p>
                </div>
                <button
                  onClick={handlePasswordReset}
                  disabled={sendingReset}
                  className="bg-[var(--accent)] hover:bg-[var(--accent-soft)] text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-all shadow-md shadow-[rgba(74,141,255,0.2)] whitespace-nowrap disabled:opacity-50"
                >
                  {sendingReset ? "Sending Link..." : "Send Reset Email"}
                </button>
              </div>
            </div>
          )}

          {activeTab === "appearance" && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-[var(--foreground)] flex items-center gap-2">
                <Sun className="w-5 h-5 text-[var(--accent)]" /> Appearance & Theme Mode
              </h2>
              <p className="text-sm text-[var(--muted)]">Customize the look and feel of the Jeevix ERMS dashboard.</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                <div
                  onClick={() => setTheme("dark")}
                  className={`p-6 rounded-2xl border cursor-pointer transition-all flex items-center gap-4 ${
                    theme === "dark"
                      ? "border-[var(--accent)] bg-[var(--surface-hover)] shadow-lg shadow-[rgba(74,141,255,0.15)]"
                      : "border-[var(--glass-border)] bg-[var(--surface)] hover:border-[var(--accent)]"
                  }`}
                >
                  <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                    <Moon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[var(--foreground)]">Dark Mode</h4>
                    <p className="text-xs text-[var(--muted)]">Sleek dark theme with neon glassmorphism</p>
                  </div>
                </div>

                <div
                  onClick={() => setTheme("light")}
                  className={`p-6 rounded-2xl border cursor-pointer transition-all flex items-center gap-4 ${
                    theme === "light"
                      ? "border-[var(--accent)] bg-[var(--surface-hover)] shadow-lg shadow-[rgba(74,141,255,0.15)]"
                      : "border-[var(--glass-border)] bg-[var(--surface)] hover:border-[var(--accent)]"
                  }`}
                >
                  <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                    <Sun className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[var(--foreground)]">Light Mode</h4>
                    <p className="text-xs text-[var(--muted)]">Clean bright dashboard aesthetic</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

