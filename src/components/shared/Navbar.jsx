import { useState, useEffect } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  Menu,
  LogOut,
  LayoutDashboard,
  ArrowUpRight,
  Bell,
  CalendarClock,
  CreditCard,
  ClipboardCheck,
  Building2,
} from "lucide-react";
import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";
import useAxios from "../../hooks/useAxios";
import useUserRole from "../../hooks/useRole";
import fallbackImage from "../../assets/profileFallback.png";
import athletedHub from "../../assets/athletesHub.png";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/courts", label: "Courts" },
  { to: "/#promotions", label: "Promotions", hash: "#promotions" },
  { to: "/#blogs", label: "Blog", hash: "#blogs" },
  { to: "/support", label: "Support" },
];

const Navbar = () => {
  const { user, logoutUser } = useAuth();
  const { role } = useUserRole();
  const axiosPublic = useAxios();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  const handlePrefetch = (to) => {
    if (to === "/courts") {
      queryClient.prefetchQuery({
        queryKey: ["courts"],
        queryFn: async () => {
          const res = await axiosPublic.get("/courts");
          return Array.isArray(res.data) ? res.data : [];
        },
        staleTime: 30_000,
      });
    } else if (to === "/#promotions") {
      queryClient.prefetchQuery({
        queryKey: ["public-coupons"],
        queryFn: async () => {
          const res = await axiosPublic.get("/coupons");
          return Array.isArray(res.data) ? res.data : [];
        },
        staleTime: 30_000,
      });
    }
  };

  const roleLabel =
    role === "admin" ? "Admin" : role === "member" ? "Member" : "Player";

  const quickLinks =
    role === "admin"
      ? [
          {
            to: "/dashboard/manage-bookings-approval",
            label: "Booking Approvals",
            icon: ClipboardCheck,
          },
          {
            to: "/dashboard/manage-courts",
            label: "Manage Courts",
            icon: Building2,
          },
        ]
      : role === "member"
      ? [
          {
            to: "/dashboard/approved-bookings",
            label: "Approved Bookings",
            icon: ClipboardCheck,
          },
          {
            to: "/dashboard/payment-history",
            label: "Payment History",
            icon: CreditCard,
          },
        ]
      : [
          {
            to: "/dashboard/pending-bookings",
            label: "Pending Bookings",
            icon: CalendarClock,
          },
        ];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Scroll smoothly to hash section after navigating to Home
  useEffect(() => {
    if (!location.hash) return;
    const el = document.querySelector(location.hash);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }, [location.pathname, location.hash]);

  const handleLogout = async () => {
    try {
      await logoutUser();
      toast.success("Logged out successfully");
      navigate("/");
    } catch {
      toast.error("Logout failed. Please try again.");
    }
  };

  const navItemClass = ({ isActive }) =>
    `relative text-sm font-medium transition-colors py-1 ${
      isActive
        ? "text-primary after:w-full"
        : "text-base-content/75 hover:text-base-content after:w-0 hover:after:w-full"
    } after:absolute after:left-0 after:bottom-0 after:h-[2px] after:bg-primary after:rounded-full after:transition-all after:duration-200`;

  const isNavItemActive = (item) => {
    if (item.hash) {
      return location.pathname === "/" && location.hash === item.hash;
    }
    if (item.to === "/") {
      return location.pathname === "/" && !location.hash;
    }
    return location.pathname === item.to;
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-200 border-b ${
        scrolled
          ? "bg-base-100/95 backdrop-blur-md border-base-300 shadow-xs"
          : "bg-base-100/80 backdrop-blur-sm border-base-300/60"
      }`}
    >
      <div className="max-w-[1440px] mx-auto h-16 flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        {/* Left: Mobile Menu + Brand */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="dropdown lg:hidden">
            <button
              type="button"
              tabIndex={0}
              aria-label="Open navigation menu"
              className="btn btn-ghost btn-square btn-sm text-base-content"
            >
              <Menu className="w-5 h-5" />
            </button>
            <ul
              tabIndex={0}
              className="menu dropdown-content mt-3 p-2 bg-base-100 border border-base-300 rounded-2xl shadow-md w-56 z-50"
            >
              {NAV_LINKS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === "/"}
                    className={() =>
                      isNavItemActive(item)
                        ? "bg-accent text-accent-content font-semibold"
                        : ""
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
              {user ? (
                <li className="mt-1 pt-1 border-t border-base-300">
                  <Link to="/dashboard">Dashboard</Link>
                </li>
              ) : (
                <li className="mt-1 pt-1 border-t border-base-300">
                  <Link to="/login">Sign in</Link>
                </li>
              )}
            </ul>
          </div>

          <Link
            to="/"
            className="flex items-center gap-2 shrink-0 focus-visible:rounded-lg"
            aria-label="SportsHub home"
          >
            <img
              src={athletedHub}
              alt="SportsHub"
              className="h-7 sm:h-8 w-auto object-contain"
            />
          </Link>
        </div>

        {/* Center: Desktop Nav */}
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {NAV_LINKS.map((item) => (
              <li key={item.to}>
                <NavLink
                  onMouseEnter={() => handlePrefetch(item.to)}
                  onFocus={() => handlePrefetch(item.to)}
                  className={() =>
                    navItemClass({ isActive: isNavItemActive(item) })
                  }
                  to={item.to}
                  end={item.to === "/"}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          {user ? (
            <div className="dropdown dropdown-end">
              <button
                type="button"
                tabIndex={0}
                aria-label="Account menu"
                className="flex items-center gap-2 rounded-full p-0.5 pr-1 sm:pr-3 border border-base-300 bg-white shadow-xs hover:border-primary/50 transition cursor-pointer"
              >
                <img
                  className="w-8 h-8 rounded-full object-cover shrink-0 bg-base-200"
                  src={user.photoURL || fallbackImage}
                  alt={user.displayName || "User avatar"}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = fallbackImage;
                  }}
                />
                <span className="hidden sm:inline text-sm font-medium text-base-content max-w-[130px] truncate">
                  {user.displayName || user.email}
                </span>
              </button>
              <ul
                tabIndex={0}
                className="dropdown-content mt-3 p-2 bg-white border border-base-300 rounded-2xl shadow-lg w-72 z-50"
              >
                {/* Header: Avatar + Name + Email + Role pill */}
                <li className="px-2.5 py-2.5 flex items-center gap-3 border-b border-base-200 mb-1.5">
                  <img
                    className="w-10 h-10 rounded-full object-cover shrink-0 border border-base-300 bg-base-200"
                    src={user.photoURL || fallbackImage}
                    alt={user.displayName || "User avatar"}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = fallbackImage;
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-base-content truncate">
                        {user.displayName || "Member"}
                      </p>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-club-100 text-primary text-[10px] font-semibold shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-success" />
                        {roleLabel}
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted truncate mt-0.5">
                      {user.email}
                    </p>
                  </div>
                </li>

                {/* Core links */}
                <li>
                  <Link
                    to="/dashboard"
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-base-content hover:bg-club-100/70 hover:text-primary transition"
                  >
                    <LayoutDashboard className="w-4 h-4 text-primary shrink-0" />
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    to="/dashboard/announcements"
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-base-content hover:bg-club-100/70 hover:text-primary transition"
                  >
                    <Bell className="w-4 h-4 text-ink-muted shrink-0" />
                    Announcements
                  </Link>
                </li>

                {/* Role-specific quick links */}
                {quickLinks.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-base-content hover:bg-club-100/70 hover:text-primary transition"
                    >
                      <item.icon className="w-4 h-4 text-ink-muted shrink-0" />
                      {item.label}
                    </Link>
                  </li>
                ))}

                {/* Sign out */}
                <li className="mt-1.5 pt-1.5 border-t border-base-200">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-error hover:bg-error/10 transition cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    Sign out
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center h-10 text-sm font-medium px-5 rounded-full border border-base-300 bg-white text-base-content shadow-xs hover:border-primary/50 hover:text-primary transition"
              >
                Sign in
              </Link>
              <Link to="/courts" className="nav-swap-btn">
                <span>Book a court</span>
                <span className="nav-swap-btn__circle" aria-hidden="true">
                  <ArrowUpRight className="nav-swap-btn__arrow" />
                </span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
