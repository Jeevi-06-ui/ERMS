export default function SettingsPage() {
  return (
    <div className="animate-fade-in-up">
      <h1 className="text-3xl font-display font-bold text-[var(--foreground)] mb-6">Settings</h1>
      <div className="glass-strong p-8 rounded-3xl border border-[var(--glass-border)] min-h-[60vh] flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 rounded-full bg-[rgba(150,150,150,0.1)] flex items-center justify-center mb-4">
          <span className="text-2xl">⚙️</span>
        </div>
        <h2 className="text-xl font-bold text-[var(--foreground)] mb-2">System Configuration</h2>
        <p className="text-[var(--muted)] max-w-md">
          This section will allow you to manage global system preferences, theme toggles, and notification settings.
        </p>
      </div>
    </div>
  );
}
