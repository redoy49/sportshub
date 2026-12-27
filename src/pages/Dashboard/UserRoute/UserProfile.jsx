import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  Clock,
  UserCircle,
  ArrowRight,
  Megaphone,
  CheckCircle2,
} from "lucide-react";
import useAuth from "../../../hooks/useAuth";
import useAxios from "../../../hooks/useAxios";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import useAnnouncements from "../../../hooks/useAnnouncements";
import LoadingSpinner from "../../../components/LoadingSpinner";
import fallbackImage from "../../../assets/profileFallback.png";
import fallbackCourt from "../../../assets/squash.webp";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
} from "../../../utils/formatters";

const UserProfile = () => {
  const { user } = useAuth();
  const axiosPublic = useAxios();
  const axiosSecure = useAxiosSecure();

  const { data: userData = {}, isLoading } = useQuery({
    queryKey: ["user", user?.email],
    enabled: !!user?.email,
    queryFn: async () => (await axiosSecure.get(`/users/email/${user.email}`)).data,
  });

  const { data: pending = [] } = useQuery({
    queryKey: ["pending-bookings", user?.email],
    enabled: !!user?.email,
    queryFn: async () =>
      (await axiosSecure.get("/bookings/pending", { params: { email: user.email } }))
        .data,
  });

  const { data: courts = [] } = useQuery({
    queryKey: ["courts"],
    queryFn: async () => {
      const res = await axiosPublic.get("/courts");
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const { data: announcements = [] } = useAnnouncements();

  if (isLoading) return <LoadingSpinner inline />;

  const pendingCount = Array.isArray(pending) ? pending.length : 0;
  const latestNotice = Array.isArray(announcements) ? announcements[0] : null;
  const quickCourts = courts.slice(0, 3);

  const steps = [
    { label: "Request sent", done: pendingCount > 0 },
    { label: "Admin approval", done: false },
    { label: "Member unlocked", done: false },
  ];

  return (
    <div className="space-y-6">
      <div className="club-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-w-0">
        <div className="flex items-center gap-5 min-w-0">
          <img
            src={userData.image || user?.photoURL || fallbackImage}
            alt={userData.name || "User"}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-base-300 shrink-0"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = fallbackImage;
            }}
          />
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold text-base-content truncate">
              {userData.name || user?.displayName || "Player"}
            </h1>
            <p className="text-sm text-ink-muted truncate">{userData.email}</p>
            <span className="inline-block mt-2 text-xs font-semibold bg-club-100 border border-club-200 text-primary px-2.5 py-0.5 rounded-full">
              Standard Account
            </span>
          </div>
        </div>
        <Link
          to="/courts"
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full club-btn-primary text-xs sm:text-sm font-semibold shrink-0"
        >
          Book a court
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Pending request status banner */}
      {pendingCount > 0 && (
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
              You have{" "}
              <span className="font-semibold tabular-nums">{pendingCount}</span>{" "}
              pending {pendingCount === 1 ? "request" : "requests"} awaiting
              admin approval.
            </p>
          </div>
          <Link
            to="/dashboard/pending-bookings"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full club-btn-primary text-xs font-semibold shrink-0"
          >
            View pending
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* 3-Step Membership Progress Tracker */}
      <div className="club-card p-5 sm:p-6">
        <h2 className="font-display text-sm font-bold text-base-content mb-4">
          Your next step to Club Member
        </h2>
        <div className="grid sm:grid-cols-3 gap-3">
          {steps.map((step, i) => (
            <div
              key={step.label}
              className={`flex items-center gap-3 p-3 rounded-2xl border ${
                step.done
                  ? "bg-club-100/70 border-club-200"
                  : "bg-base-100 border-base-200"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 tabular-nums ${
                  step.done
                    ? "bg-primary text-white"
                    : "bg-white border border-base-300 text-ink-muted"
                }`}
              >
                {step.done ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
              </div>
              <span
                className={`text-xs sm:text-sm font-semibold ${
                  step.done ? "text-primary" : "text-base-content/80"
                }`}
              >
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Bento Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="club-card-lime p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-accent-content/75">
              Registered on
            </p>
            <p className="font-display text-2xl font-bold tabular-nums mt-1.5">
              {formatDate(userData.createdAt)}
            </p>
          </div>
          <CalendarDays className="w-5 h-5 text-accent-content shrink-0" />
        </div>

        <div className="club-card p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-ink-muted">
              Pending requests
            </p>
            <p className="font-display text-3xl font-bold text-base-content tabular-nums mt-1">
              {pendingCount}
            </p>
          </div>
          <Clock className="w-5 h-5 text-primary shrink-0" />
        </div>

        <div className="club-card p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-ink-muted">Account tier</p>
            <p className="font-display text-2xl font-bold text-base-content mt-1.5 capitalize">
              {userData.role || "user"}
            </p>
          </div>
          <UserCircle className="w-5 h-5 text-primary shrink-0" />
        </div>
      </div>

      {/* Quick Pick Courts */}
      {quickCourts.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-base-content">
              Popular courts
            </h2>
            <Link
              to="/courts"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View all courts
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickCourts.map((court) => (
              <Link
                key={court._id}
                to={`/courts?type=${encodeURIComponent(court.type || "")}`}
                className="group club-card club-card-interactive p-3.5 flex items-center gap-3.5 min-w-0"
              >
                <img
                  src={court.image || fallbackCourt}
                  alt={court.name || court.type}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = fallbackCourt;
                  }}
                  className="w-16 h-16 rounded-xl object-cover border border-base-300 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-base-content truncate group-hover:text-primary transition">
                    {court.name || court.type}
                  </p>
                  <p className="text-xs text-ink-muted">{court.type}</p>
                  <p className="text-xs font-semibold text-primary tabular-nums mt-0.5">
                    {formatCurrency(court.price)} / hr
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 club-card p-6">
          <h2 className="font-display text-lg font-semibold text-base-content mb-4">
            Account information
          </h2>
          <dl className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-ink-muted">Full name</dt>
              <dd className="font-medium text-base-content mt-0.5 break-words">
                {userData.name || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Email</dt>
              <dd className="font-medium text-base-content mt-0.5 break-all">
                {userData.email || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Role</dt>
              <dd className="font-medium text-base-content mt-0.5 capitalize">
                {userData.role || "user"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Membership note</dt>
              <dd className="text-ink-muted mt-0.5">
                Upgrade automatically once an admin approves your first booking.
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-5 club-card p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-base-content">
              Latest announcement
            </h2>
            <Link
              to="/dashboard/announcements"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          {latestNotice ? (
            <div className="flex items-start gap-3 flex-1">
              <div className="w-9 h-9 rounded-xl bg-club-100 border border-club-200 flex items-center justify-center shrink-0">
                <Megaphone className="w-4 h-4 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-sm text-base-content leading-relaxed line-clamp-3 break-words">
                  {latestNotice.text}
                </p>
                <p className="text-xs text-ink-muted mt-1.5 tabular-nums">
                  {formatDateTime(latestNotice.createdAt)}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-ink-muted">No announcements posted yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
