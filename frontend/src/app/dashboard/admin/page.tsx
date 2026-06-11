import { Button } from "@/components/ui/button";

export default function AdminDashboard() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Super Admin Dashboard</h1>
      <p className="text-muted-foreground mb-4">Welcome to the control center.</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 border rounded-xl shadow-sm">
          <h3 className="font-semibold mb-2">Total Users</h3>
          <p className="text-3xl font-bold">124</p>
        </div>
        <div className="p-6 border rounded-xl shadow-sm">
          <h3 className="font-semibold mb-2">Active Projects</h3>
          <p className="text-3xl font-bold">12</p>
        </div>
        <div className="p-6 border rounded-xl shadow-sm">
          <h3 className="font-semibold mb-2">Pending Approvals</h3>
          <p className="text-3xl font-bold">5</p>
        </div>
      </div>
    </div>
  );
}
