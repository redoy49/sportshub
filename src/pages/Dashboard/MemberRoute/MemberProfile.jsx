import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  CheckCircle2,
  UserCircle,
  ArrowRight,
  CreditCard,
  Megaphone,
} from "lucide-react";
import useAuth from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import useAnnouncements from "../../../hooks/useAnnouncements";
import LoadingSpinner from "../../../components/LoadingSpinner";
import fallbackImage from "../../../assets/profileFallback.png";
import { formatDate, formatDateTime } from "../../../utils/formatters";

const MemberProfile = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();

  const { data: member = {}, isLoading } = useQuery({
    queryKey: ["member", user?.email],
    enabled: !!user?.email,
    queryFn: async () => (await axiosSecure.get(`/users/email/${user.email}`)).data,
  });

  const { data: confirmed = [] } = useQuery({
    queryKey: ["confirmed-bookings", user?.email],
    enabled: !!user?.email,
    queryFn: async () =>
      (await axiosSecure.get("/bookings/confirmed", { params: { email: user.email } }))
        .data,
  });

  const { data: pending = [] } = useQuery({
    queryKey: ["pending-bookings", user?.email],
    enabled: !!user?.email,
    queryFn: async () =>
      (await axiosSecure.get("/bookings/pending", { params: { email: user.email } }))
        .data,
  });

  const { data: approved = [] } = useQuery({
    queryKey: ["approved-bookings", user?.email],
    enabled: !!user?.email,
    queryFn: async () =>
      (await axiosSecure.get("/bookings/approved", { params: { email: user.email } }))
        .data,
  });

  const { data: announcements = [] } = useAnnouncements();

  if (isLoading) return <LoadingSpinner inline />;

  const confirmedCount = Array.isArray(confirmed) ? confirmed.length : 0;
  const pendingCount = Array.isArray(pending) ? pending.length : 0;
  const approvedCount = Array.isArray(approved) ? approved.length : 0;
  const latestNotice = Array.isArray(announcements) ? announcements[0] : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="club-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-w-0">
        <div className="flex items-center gap-5 min-w-0">
          <img
            src={member.image || user?.photoURL || fallbackImage}
            alt={member.name || "Member"}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-base-300 shrink-0"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = fallbackImage;
            }}
          />
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold text-base-content truncate">
              {member.name || user?.displayName || "Member"}
            </h1>
            <p className="text-sm text-ink-muted truncate">{member.email}</p>
            <span className="inline-block mt-2 text-xs font-semibold bg-accent text-accent-content px-2.5 py-0.5 rounded-full">
              Club Member
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <Link
            to="/dashboard/approved-bookings"
            className="inline-flex items-center px-4 py-2 rounded-full border border-base-300 bg-white text-xs font-semibold text-base-content hover:border-primary/50 transition"
          >
            Pay approved
          </Link>
          <Link
            to="/courts"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full club-btn-primary text-xs font-semibold"
          >
            Book a court
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Approved awaiting payment alert */}
      {approvedCount > 0 && (
        <div
          className="rounded-2xl border border-club-200 p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{
            backgroundImage:
              "linear-gradient(90deg, #f3f9ee 0%, #e7f3dc 100%)",
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white border border-club-200 flex items-center justify-center shrink-0">
              <CreditCard className="w-4 h-4 text-primary" />
            </div>
            <p className="text-sm text-base-content">
              <span className="font-semibold tabular-nums">
                {approvedCount}
              </span>{" "}
              approved {approvedCount === 1 ? "booking is" : "bookings are"}{" "}
              ready for payment.
            </p>
          </div>
          <Link
            to="/dashboard/approved-bookings"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full club-btn-primary text-xs font-semibold shrink-0"
          >
            Pay now
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Bento Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="club-card-lime p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-accent-content/75">
              Member since
            </p>
            <p className="font-display text-2xl font-bold tabular-nums mt-1.5">
              {formatDate(member.createdAt)}
            </p>
          </div>
          <CalendarDays className="w-5 h-5 text-accent-content shrink-0" />
        </div>

        <div className="club-card p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-ink-muted">
              Confirmed bookings
            </p>
            <p className="font-display text-3xl font-bold text-base-content tabular-nums mt-1">
              {confirmedCount}
            </p>
          </div>
          <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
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
          <UserCircle className="w-5 h-5 text-primary shrink-0" />
        </div>
      </div>

      {/* Account Details + Latest Announcement */}
      <div className="grid lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 club-card p-6">
          <h2 className="font-display text-lg font-semibold text-base-content mb-4">
            Account information
          </h2>
          <dl className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-ink-muted">Full name</dt>
              <dd className="font-medium text-base-content mt-0.5 break-words">
                {member.name || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Email</dt>
              <dd className="font-medium text-base-content mt-0.5 break-all">
                {member.email || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Role</dt>
              <dd className="font-medium text-base-content mt-0.5 capitalize">
                {member.role || "member"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Joined</dt>
              <dd className="font-medium text-base-content mt-0.5 tabular-nums">
                {formatDate(member.createdAt)}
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

export default MemberProfile;
