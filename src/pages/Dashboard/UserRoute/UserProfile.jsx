import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Clock, UserCircle, ArrowRight } from "lucide-react";
import useAuth from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import LoadingSpinner from "../../../components/LoadingSpinner";
import fallbackImage from "../../../assets/profileFallback.png";
import { formatDate } from "../../../utils/formatters";

const UserProfile = () => {
  const { user } = useAuth();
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

  if (isLoading) return <LoadingSpinner inline />;

  const pendingCount = Array.isArray(pending) ? pending.length : 0;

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

      <div className="club-card p-6">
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
    </div>
  );
};

export default UserProfile;
