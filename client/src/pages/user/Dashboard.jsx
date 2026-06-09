import { useQuery } from "@tanstack/react-query";
import api from "../../api/axios";
import { Badge, statusColor } from "../../components/ui/Badge";
import { formatDate } from "../../utils/formatDate";
import { useAuth } from "../../context/AuthContext";
import {
  Package,
  ClockAlert,
  CheckCircle2,
  AlertTriangle,
  Boxes,
  Users,
  ShieldCheck,
  ClipboardList,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Link } from "react-router-dom";

const STATUS_COLORS = {
  pending: "#f59e0b",
  approved: "#10b981",
  rejected: "#f43f5e",
  returned: "#3b82f6",
  overdue: "#dc2626",
};

export default function Dashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => (await api.get("/dashboard/stats")).data,
  });

  if (isLoading) return <div className="text-slate-500">Loading…</div>;
  if (!data) return null;

  const bookingPie = Object.entries(data.bookings).map(([k, v]) => ({
    name: k,
    value: v,
  }));
  const totalBookings = bookingPie.reduce((s, x) => s + x.value, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isAdmin ? "Admin Dashboard" : "My Dashboard"}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Overview of {isAdmin ? "organization-wide" : "your"} asset activity.
          </p>
        </div>
        <Link
          to={isAdmin ? "/admin/bookings" : "/assets"}
          className="btn-primary"
        >
          {isAdmin ? "Review bookings" : "Browse assets"}
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {isAdmin && (
          <>
            <StatCard
              icon={Boxes}
              label="Total Assets"
              value={data.totals.assets}
              accent="from-brand-500 to-indigo-600"
            />
            <StatCard
              icon={Package}
              label="Units Available"
              value={`${data.totals.available}/${data.totals.units}`}
              accent="from-emerald-500 to-teal-600"
            />
            <StatCard
              icon={Users}
              label="Users"
              value={data.totals.users}
              accent="from-pink-500 to-rose-600"
            />
            <StatCard
              icon={ShieldCheck}
              label="Pending Approvals"
              value={data.bookings.pending}
              accent="from-amber-500 to-orange-600"
            />
          </>
        )}
        {!isAdmin && (
          <>
            <StatCard
              icon={ClipboardList}
              label="Pending"
              value={data.bookings.pending}
              accent="from-amber-500 to-orange-600"
            />
            <StatCard
              icon={CheckCircle2}
              label="Approved"
              value={data.bookings.approved}
              accent="from-emerald-500 to-teal-600"
            />
            <StatCard
              icon={ClockAlert}
              label="Overdue"
              value={data.bookings.overdue}
              accent="from-rose-500 to-red-600"
            />
            <StatCard
              icon={Package}
              label="Returned"
              value={data.bookings.returned}
              accent="from-blue-500 to-indigo-600"
            />
          </>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Bookings status pie */}
        <div className="card p-5 lg:col-span-1">
          <p className="font-semibold mb-3">Bookings by status</p>
          {totalBookings === 0 ? (
            <EmptyChart message="No bookings yet" />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={bookingPie.filter((b) => b.value > 0)}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {bookingPie
                    .filter((b) => b.value > 0)
                    .map((e, i) => (
                      <Cell key={i} fill={STATUS_COLORS[e.name]} />
                    ))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
                <Legend
                  formatter={(value) => (
                    <span style={{ color: "currentColor", fontSize: 12 }}>
                      {value}
                    </span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Asset by category bar (admin) */}
        {isAdmin && (
          <div className="card p-5 lg:col-span-2">
            <p className="font-semibold mb-3">Inventory by category</p>
            {data.byCategory.length === 0 ? (
              <EmptyChart message="No assets yet" />
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart
                  data={data.byCategory.map((c) => ({
                    category: c._id,
                    Total: c.total,
                    Available: c.available,
                  }))}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e2e8f0"
                    className="dark:stroke-slate-800"
                  />
                  <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      background: "#0f172a",
                      border: "none",
                      color: "#fff",
                      borderRadius: 8,
                    }}
                  />
                  <Legend />
                  <Bar dataKey="Total" fill="#6366f1" radius={[6, 6, 0, 0]} />
                  <Bar
                    dataKey="Available"
                    fill="#10b981"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        )}
      </div>

      {/* Recent bookings */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <p className="font-semibold">Recent bookings</p>
          <Link
            to={isAdmin ? "/admin/bookings" : "/bookings"}
            className="text-sm text-brand-600 hover:underline"
          >
            View all
          </Link>
        </div>
        {data.recent.length === 0 ? (
          <div className="py-10 text-center text-slate-500">
            No bookings yet.
          </div>
        ) : (
          <div className="overflow-x-auto -mx-5">
            <table className="min-w-full text-sm">
              <thead className="text-left text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-2">Asset</th>
                  {isAdmin && <th className="px-5 py-2">User</th>}
                  <th className="px-5 py-2">Qty</th>
                  <th className="px-5 py-2">Dates</th>
                  <th className="px-5 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.recent.map((b) => (
                  <tr key={b._id}>
                    <td className="px-5 py-3 font-medium">
                      {b.asset?.name || "—"}
                    </td>
                    {isAdmin && (
                      <td className="px-5 py-3 text-slate-500">
                        {b.user?.email}
                      </td>
                    )}
                    <td className="px-5 py-3">{b.quantity}</td>
                    <td className="px-5 py-3 text-slate-500">
                      {formatDate(b.startDate)} → {formatDate(b.endDate)}
                    </td>
                    <td className="px-5 py-3">
                      <Badge color={statusColor(b.status)}>{b.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <div className="card p-4 flex items-center gap-4 overflow-hidden relative">
      <div
        className={`h-12 w-12 rounded-xl bg-gradient-to-br ${accent} text-white flex items-center justify-center shrink-0`}
      >
        <Icon size={22} />
      </div>
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-wider text-slate-500">
          {label}
        </p>
        <p className="text-2xl font-bold truncate">{value ?? 0}</p>
      </div>
    </div>
  );
}

function EmptyChart({ message }) {
  return (
    <div className="h-[240px] flex items-center justify-center text-slate-400 text-sm">
      <AlertTriangle size={16} className="mr-2" />
      {message}
    </div>
  );
}

function PieTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const { name, value } = payload[0];
  const color = STATUS_COLORS[name] || "#6366f1";
  return (
    <div
      style={{
        background: "#1e293b",
        border: `1px solid ${color}`,
        borderRadius: 8,
        padding: "8px 14px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
      }}
    >
      <p
        style={{
          color: color,
          fontWeight: 700,
          fontSize: 13,
          textTransform: "capitalize",
          marginBottom: 2,
        }}
      >
        {name}
      </p>
      <p style={{ color: "#f1f5f9", fontSize: 15, fontWeight: 600 }}>
        {value} booking{value !== 1 ? "s" : ""}
      </p>
    </div>
  );
}
