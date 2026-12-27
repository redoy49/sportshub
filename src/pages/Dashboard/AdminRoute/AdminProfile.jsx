import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Users,
  LayoutGrid,
  UserCheck,
  Wallet,
  ArrowRight,
  Clock,
  ShieldCheck,
  Plus,
  Tag,
  Megaphone,
  Trophy,
} from "lucide-react";
import useAuth from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import LoadingSpinner from "../../../components/LoadingSpinner";
import fallbackImage from "../../../assets/profileFallback.png";
import { formatCurrency, formatDate } from "../../../utils/formatters";
import RevenueChart from "./RevenueChart";
import AdminCharts from "./AdminCharts";

const AdminProfile = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();

  const { data: admin = {}, isLoading: loadingAdmin } = useQuery({
    queryKey: ["admin", user?.email],
    enabled: !!user?.email,
    queryFn: async () => (await axiosSecure.get(`/users/email/${user.email}`)).data,
  });

  const { data: courts = [], isLoading: loadingCourts } = useQuery({
    queryKey: ["courts"],
    queryFn: async () => (await axiosSecure.get("/courts")).data,
  });

  const { data: users = [], isLoading: loadingUsers } = useQuery({
    queryKey: ["users"],
    queryFn: async () => (await axiosSecure.get("/users")).data,
  });

  const { data: bookings = [], isLoading: loadingBookings } = useQuery({
    queryKey: ["bookings"],
    queryFn: async () => (await axiosSecure.get("/bookings")).data,
  });

  if (loadingAdmin) return <LoadingSpinner inline />;

  const safeUsers = Array.isArray(users) ? users : [];
  const safeCourts = Array.isArray(courts) ? courts : [];
  const safeBookings = Array.isArray(bookings) ? bookings : [];

  const totalMembers = safeUsers.filter((u) => u.role === "member").length;
  const totalRevenue = safeBookings.reduce(
    (sum, b) => sum + Number(b.price || 0),
    0
  );
  const recentBookings = safeBookings.slice(-6).reverse();

  // Booking status breakdown (computed from existing bookings query)
  const confirmedCount = safeBookings.filter(
    (b) => b.status === "confirmed"
  ).length;
  const approvedCount = safeBookings.filter(
    (b) => b.status === "approved"
  ).length;
  const pendingCount = safeBookings.filter(
    (b) => b.status === "pending" || !b.status
  ).length;
  const statusBase = Math.max(safeBookings.length, 1);

  const statusBreakdown = [
    {
      label: "Confirmed",
      count: confirmedCount,
      pct: Math.round((confirmedCount / statusBase) * 100),
      barClass: "bg-primary",
    },
    {
      label: "Approved (unpaid)",
      count: approvedCount,
      pct: Math.round((approvedCount / statusBase) * 100),
      barClass: "bg-accent border border-primary/25",
    },
    {
      label: "Pending review",
      count: pendingCount,
      pct: Math.round((pendingCount / statusBase) * 100),
      barClass: "bg-warning",
    },
  ];

  // Top booked court / sport
  const courtCounts = new Map();
  for (const b of safeBookings) {
    const key = b.courtName || "Court";
    courtCounts.set(key, (courtCounts.get(key) || 0) + 1);
  }
  const topCourtEntry = Array.from(courtCounts.entries()).sort(
    (a, b) => b[1] - a[1]
  )[0];
  const topCourtPct = topCourtEntry
    ? Math.round((topCourtEntry[1] / statusBase) * 100)
    : 0;

  const quickActions = [
    {
      to: "/dashboard/manage-bookings-approval",
      label: "Approve bookings",
      desc: "Review pending requests",
      icon: ShieldCheck,
    },
    {
      to: "/dashboard/manage-courts",
      label: "Manage courts",
      desc: "Add or edit court slots",
      icon: Plus,
    },
    {
      to: "/dashboard/manage-coupons",
      label: "Create coupon",
      desc: "Manage discount passes",
      icon: Tag,
    },
    {
      to: "/dashboard/make-announcements",
      label: "Post announcement",
      desc: "Notify club members",
      icon: Megaphone,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Admin Profile Header Card */}
      <div className="club-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <img
            src={admin.image || user?.photoURL || fallbackImage}
            alt={admin.name || "Admin"}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-base-300 shrink-0"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = fallbackImage;
            }}
          />
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold text-base-content truncate">
              {admin.name || "Club Admin"}
            </h1>
            <p className="text-sm text-ink-muted truncate">{admin.email}</p>
            <span className="inline-block mt-2 text-xs font-semibold bg-accent text-accent-content px-2.5 py-0.5 rounded-full">
              Admin Dashboard
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <Link
            to="/dashboard/manage-courts"
            className="inline-flex items-center px-4 py-2 rounded-full border border-base-300 bg-white text-xs font-semibold text-base-content hover:border-primary/50 transition"
          >
            Manage courts
          </Link>
          <Link
            to="/dashboard/manage-bookings-approval"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full club-btn-primary text-xs font-semibold"
          >
            Approvals
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Conditional Pending Approvals Banner */}
      {!loadingBookings && pendingCount > 0 && (
        <div
          className="rounded-2xl border border-club-200 p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{
            backgroundImage:
              "linear-gradient(90deg, #f3f9ee 0%, #e7f3dc 100%)",
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white border border-club-200 flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4 text-primary" />
            </div>
            <p className="text-sm text-base-content">
              <span className="font-semibold tabular-nums">
                {pendingCount}
              </span>{" "}
              booking {pendingCount === 1 ? "request is" : "requests are"}{" "}
              waiting for your approval.
            </p>
          </div>
          <Link
            to="/dashboard/manage-bookings-approval"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full club-btn-primary text-xs font-semibold shrink-0"
          >
            Review now
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Bento KPI Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          className="club-card p-5 flex items-start justify-between gap-3"
          style={{
            backgroundImage:
              "linear-gradient(155deg, #ffffff 0%, #f1f7ec 100%)",
          }}
        >
          <div>
            <p className="text-xs font-medium text-ink-muted">Total revenue</p>
            <p className="font-display text-3xl font-bold text-primary tabular-nums mt-1.5">
              {loadingBookings ? "…" : formatCurrency(totalRevenue)}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-club-100 border border-club-200 flex items-center justify-center shrink-0">
            <Wallet className="w-5 h-5 text-primary" />
          </div>
        </div>

        <div className="club-card p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-ink-muted">Total courts</p>
            <p className="font-display text-3xl font-bold text-base-content tabular-nums mt-1.5">
              {loadingCourts ? "…" : safeCourts.length}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-club-100 border border-club-200 flex items-center justify-center shrink-0">
            <LayoutGrid className="w-5 h-5 text-primary" />
          </div>
        </div>

        <div className="club-card p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-ink-muted">Total users</p>
            <p className="font-display text-3xl font-bold text-base-content tabular-nums mt-1.5">
              {loadingUsers ? "…" : safeUsers.length}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-club-100 border border-club-200 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-primary" />
          </div>
        </div>

        <div className="club-card p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-ink-muted">Active members</p>
            <p className="font-display text-3xl font-bold text-base-content tabular-nums mt-1.5">
              {loadingUsers ? "…" : totalMembers}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-club-100 border border-club-200 flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5 text-primary" />
          </div>
        </div>
      </div>

      {/* Row 3: Revenue Chart + Booking Status Breakdown */}
      <div className="grid lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8">
          <RevenueChart bookings={safeBookings} />
        </div>

        <div className="lg:col-span-4 club-card p-5 sm:p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-base-content">
                Booking status
              </h3>
              <span className="text-xs text-ink-muted tabular-nums">
                {safeBookings.length} total
              </span>
            </div>

            <div className="space-y-4">
              {statusBreakdown.map((item) => (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-base-content">
                      {item.label}
                    </span>
                    <span className="text-ink-muted tabular-nums">
                      {item.count} ({item.pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-base-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.barClass}`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {topCourtEntry && (
            <div className="pt-4 border-t border-base-200 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-club-100 border border-club-200 flex items-center justify-center shrink-0">
                <Trophy className="w-4 h-4 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-ink-muted">
                  Most booked
                </p>
                <p className="text-sm font-semibold text-base-content truncate">
                  {topCourtEntry[0]}{" "}
                  <span className="text-xs font-medium text-primary tabular-nums">
                    ({topCourtPct}%)
                  </span>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Row 3.5: Bookings by Court + Peak Hours Charts */}
      <AdminCharts bookings={safeBookings} />

      {/* Row 4: Recent Bookings + Quick Actions */}
      <div className="grid lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 club-card p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="font-display text-lg font-semibold text-base-content">
              Recent bookings
            </h3>
            <Link
              to="/dashboard/manage-bookings"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="space-y-3 flex-1">
            {loadingBookings && (
              <p className="text-sm text-ink-muted">Loading activity…</p>
            )}

            {!loadingBookings && recentBookings.length === 0 && (
              <p className="text-sm text-ink-muted">No recent bookings yet.</p>
            )}

            {!loadingBookings &&
              recentBookings.map((b, i) => (
                <div
                  key={b._id || i}
                  className="flex items-center justify-between gap-3 pb-3 border-b border-base-200 last:border-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-base-content truncate">
                      {b.courtName || "Court"}
                    </p>
                    <p className="text-xs text-ink-muted truncate">
                      {formatDate(b.date)}
                      {b.status ? ` · ${b.status}` : ""}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-primary tabular-nums shrink-0">
                    {formatCurrency(b.price)}
                  </span>
                </div>
              ))}
          </div>
        </div>

        <div className="lg:col-span-4 club-card p-5 sm:p-6 flex flex-col">
          <h3 className="font-display text-lg font-semibold text-base-content mb-4">
            Quick actions
          </h3>
          <div className="space-y-2.5 flex-1">
            {quickActions.map((action) => (
              <Link
                key={action.to}
                to={action.to}
                className="group flex items-center gap-3 p-3 rounded-2xl border border-base-200 bg-base-100/70 hover:bg-club-100/60 hover:border-primary/40 transition"
              >
                <div className="w-9 h-9 rounded-xl bg-white border border-base-300 flex items-center justify-center shrink-0 group-hover:border-primary/40">
                  <action.icon className="w-4 h-4 text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-base-content truncate">
                    {action.label}
                  </p>
                  <p className="text-xs text-ink-muted truncate">
                    {action.desc}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-ink-muted group-hover:text-primary group-hover:translate-x-0.5 transition shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
