import { Link, NavLink, Outlet, useNavigate } from "react-router";
import {
  Home,
  CalendarDays,
  CreditCard,
  Users,
  Settings,
  Megaphone,
  Check,
  CheckCircle2,
  Tag,
  ShieldCheck,
  LogOut,
  ArrowLeft,
  Menu,
} from "lucide-react";
import toast from "react-hot-toast";
import useUserRole from "../hooks/useRole";
import useAuth from "../hooks/useAuth";
import athletedHub from "../assets/athletesHub.png";
import fallbackImage from "../assets/profileFallback.png";

const DashboardLayout = () => {
  const { role, roleLoading } = useUserRole();
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  const closeDrawer = () => {
    const toggle = document.getElementById("dashboard-drawer");
    if (toggle) toggle.checked = false;
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      toast.success("Logged out successfully");
      navigate("/");
    } catch {
      toast.error("Logout failed");
    }
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
      isActive
        ? "bg-accent text-accent-content shadow-xs"
        : "text-base-content/75 hover:bg-base-200 hover:text-base-content"
    }`;

  return (
    <div className="drawer lg:drawer-open bg-base-100 min-h-screen">
      <input id="dashboard-drawer" type="checkbox" className="drawer-toggle" />

      {/* CONTENT */}
      <div className="drawer-content flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 h-14 border-b border-base-300 bg-base-100/95 backdrop-blur-sm">
          <label
            htmlFor="dashboard-drawer"
            aria-label="Open sidebar navigation"
            className="btn btn-ghost btn-square btn-sm cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </label>

          <Link to="/" aria-label="SportsHub home">
            <img src={athletedHub} alt="SportsHub" className="h-7 w-auto" />
          </Link>

          <span className="text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-md bg-club-100 text-primary capitalize">
            {roleLoading ? "…" : role}
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto min-w-0">
          <Outlet />
        </main>
      </div>

      {/* SIDEBAR */}
      <div className="drawer-side z-40">
        <label
          htmlFor="dashboard-drawer"
          aria-label="Close sidebar"
          className="drawer-overlay"
        />

        <aside
          className="w-72 min-h-full border-r border-base-300 p-5 flex flex-col"
          style={{
            backgroundImage:
              "linear-gradient(180deg, #ffffff 0%, #f5f8f2 100%)",
          }}
        >
          {/* Logo */}
          <div className="flex items-center justify-between mb-6">
            <Link to="/" className="flex items-center" onClick={closeDrawer}>
              <img src={athletedHub} alt="SportsHub" className="h-8 w-auto" />
            </Link>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-club-100 border border-club-200 text-primary capitalize">
              {roleLoading ? "…" : role}
            </span>
          </div>

          <Link
            to="/"
            onClick={closeDrawer}
            className="inline-flex items-center gap-2 text-xs font-medium text-ink-muted hover:text-primary mb-5 px-1 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to website
          </Link>

          {/* Navigation */}
          <nav className="flex-1 space-y-1" aria-label="Dashboard navigation">
            <NavLink
              to="/dashboard"
              end
              onClick={closeDrawer}
              className={navLinkClass}
            >
              <Home className="w-4 h-4 shrink-0" />
              Overview
            </NavLink>

            {!roleLoading && role === "user" && (
              <>
                <NavLink
                  to="/dashboard/pending-bookings"
                  onClick={closeDrawer}
                  className={navLinkClass}
                >
                  <CalendarDays className="w-4 h-4 shrink-0" />
                  Pending Bookings
                </NavLink>
                <NavLink
                  to="/dashboard/announcements"
                  onClick={closeDrawer}
                  className={navLinkClass}
                >
                  <Megaphone className="w-4 h-4 shrink-0" />
                  Announcements
                </NavLink>
              </>
            )}

            {!roleLoading && role === "member" && (
              <>
                <NavLink
                  to="/dashboard/pending-bookings"
                  onClick={closeDrawer}
                  className={navLinkClass}
                >
                  <CalendarDays className="w-4 h-4 shrink-0" />
                  Pending Bookings
                </NavLink>
                <NavLink
                  to="/dashboard/approved-bookings"
                  onClick={closeDrawer}
                  className={navLinkClass}
                >
                  <Check className="w-4 h-4 shrink-0" />
                  Approved Bookings
                </NavLink>
                <NavLink
                  to="/dashboard/confirmed-bookings"
                  onClick={closeDrawer}
                  className={navLinkClass}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Confirmed Bookings
                </NavLink>
                <NavLink
                  to="/dashboard/payment-history"
                  onClick={closeDrawer}
                  className={navLinkClass}
                >
                  <CreditCard className="w-4 h-4 shrink-0" />
                  Payment History
                </NavLink>
                <NavLink
                  to="/dashboard/announcements"
                  onClick={closeDrawer}
                  className={navLinkClass}
                >
                  <Megaphone className="w-4 h-4 shrink-0" />
                  Announcements
                </NavLink>
              </>
            )}

            {!roleLoading && role === "admin" && (
              <>
                <NavLink
                  to="/dashboard/manage-bookings-approval"
                  onClick={closeDrawer}
                  className={navLinkClass}
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  Booking Approvals
                </NavLink>
                <NavLink
                  to="/dashboard/manage-members"
                  onClick={closeDrawer}
                  className={navLinkClass}
                >
                  <Users className="w-4 h-4 shrink-0" />
                  Manage Members
                </NavLink>
                <NavLink
                  to="/dashboard/manage-users"
                  onClick={closeDrawer}
                  className={navLinkClass}
                >
                  <Users className="w-4 h-4 shrink-0" />
                  All Users
                </NavLink>
                <NavLink
                  to="/dashboard/manage-courts"
                  onClick={closeDrawer}
                  className={navLinkClass}
                >
                  <Settings className="w-4 h-4 shrink-0" />
                  Manage Courts
                </NavLink>
                <NavLink
                  to="/dashboard/manage-bookings"
                  onClick={closeDrawer}
                  className={navLinkClass}
                >
                  <CalendarDays className="w-4 h-4 shrink-0" />
                  Confirmed Bookings
                </NavLink>
                <NavLink
                  to="/dashboard/manage-coupons"
                  onClick={closeDrawer}
                  className={navLinkClass}
                >
                  <Tag className="w-4 h-4 shrink-0" />
                  Manage Coupons
                </NavLink>
                <NavLink
                  to="/dashboard/make-announcements"
                  onClick={closeDrawer}
                  className={navLinkClass}
                >
                  <Megaphone className="w-4 h-4 shrink-0" />
                  Announcements
                </NavLink>
              </>
            )}
          </nav>

          {/* Footer User Strip */}
          <div className="pt-4 mt-6 border-t border-base-300 space-y-3">
            {user && (
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={user.photoURL || fallbackImage}
                  alt={user.displayName || "User"}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = fallbackImage;
                  }}
                  className="w-9 h-9 rounded-full object-cover border border-base-300 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-base-content truncate">
                    {user.displayName || "Account"}
                  </p>
                  <p className="text-xs text-ink-muted truncate">{user.email}</p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border border-base-300 bg-white text-xs font-semibold text-base-content hover:text-error hover:border-error/40 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default DashboardLayout;
