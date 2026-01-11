import { useState, useEffect } from "react";
import API from "../api";
import Button from "../components/ui/button";
import {
  MapPin,
  Users,
  Plane,
  DollarSign,
  MessageSquare,
  LogOut,
} from "lucide-react";

function AdminDashboard({ user, onLogout }) {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [trips, setTrips] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const [statsRes, usersRes, tripsRes, feedbackRes] = await Promise.all([
        API.get("/api/admin/stats"),
        API.get("/api/admin/users"),
        API.get("/api/admin/trips"),
        API.get("/api/admin/feedback"),
      ]);

      setStats(statsRes.data);
      setUsers(usersRes.data);
      setTrips(tripsRes.data);
      setFeedback(feedbackRes.data);
    } catch (err) {
      console.error("Failed to fetch admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-50">
      <header className="bg-white shadow-sm border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
              <MapPin className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-blue-900">
              TripSense Admin
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-gray-700 font-medium">
              Admin: {user?.username}
            </span>
            <Button
              onClick={onLogout}
              className="border border-gray-200 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* STATS */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <StatCard
              label="Total Users"
              value={stats.total_users}
              icon={<Users className="w-8 h-8 text-blue-600" />}
              color="blue"
            />
            <StatCard
              label="Total Trips"
              value={stats.total_trips}
              icon={<Plane className="w-8 h-8 text-green-600" />}
              color="green"
            />
            <StatCard
              label="Avg Budget"
              value={`₹${stats.avg_budget.toLocaleString()}`}
              icon={<DollarSign className="w-8 h-8 text-purple-600" />}
              color="purple"
            />
          </div>
        )}

        {/* USERS & TRIPS */}
        <div className="grid lg:grid-cols-2 gap-8">
          <Section title="Registered Users" icon={<Users />}>
            {users.map((u) => (
              <Item key={u.id}>
                <strong>{u.username}</strong>
                <div className="text-sm text-gray-600">
                  Joined: {new Date(u.created_at).toLocaleDateString()}
                </div>
              </Item>
            ))}
          </Section>

          <Section title="All Trips" icon={<Plane />}>
            {trips.map((t) => (
              <Item key={t.id}>
                <strong>{t.destination}</strong>
                <div className="text-sm text-gray-600">
                  {t.total_days} days · ₹{t.budget.toLocaleString()}
                </div>
              </Item>
            ))}
          </Section>
        </div>

        {/* FEEDBACK */}
        <div className="mt-10">
          <Section title="User Feedback" icon={<MessageSquare />}>
            {feedback.map((f) => (
              <Item key={f.id}>
                {f.feedback_text}
                <div className="text-sm text-gray-600">
                  {new Date(f.created_at).toLocaleDateString()}
                </div>
              </Item>
            ))}
          </Section>
        </div>
      </main>
    </div>
  );
}

/* ---------- Helpers ---------- */

function StatCard({ label, value, icon, color }) {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 flex justify-between">
      <div>
        <p className="text-gray-600">{label}</p>
        <p className={`text-3xl font-bold text-${color}-600`}>{value}</p>
      </div>
      <div className={`bg-${color}-100 p-3 rounded-xl`}>{icon}</div>
    </div>
  );
}

function Section({ title, icon, children }) {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
        {icon}
        {title}
      </h3>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {children.length ? children : <p className="text-gray-500">No data</p>}
      </div>
    </div>
  );
}

function Item({ children }) {
  return (
    <div className="border border-gray-200 rounded-xl p-4 hover:border-blue-300 transition">
      {children}
    </div>
  );
}

export default AdminDashboard;
