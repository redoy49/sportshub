import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Users, LayoutGrid, UserCheck, Wallet, ArrowRight } from "lucide-react";
import useAuth from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import LoadingSpinner from "../../../components/LoadingSpinner";
import fallbackImage from "../../../assets/profileFallback.png";
import { formatCurrency, formatDate } from "../../../utils/formatters";
import RevenueChart from "./RevenueChart";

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

      {/* Chart + Recent Activity Bento */}
      <div className="grid lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8">
          <RevenueChart bookings={safeBookings} />
        </div>

        <div className="lg:col-span-4 club-card p-5 sm:p-6 flex flex-col">
          <h3 className="font-display text-lg font-semibold text-base-content mb-4">
            Recent bookings
          </h3>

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
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-primary tabular-nums shrink-0">
                    {formatCurrency(b.price)}
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
