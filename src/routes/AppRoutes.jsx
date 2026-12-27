import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router";

import RootLayout from "../layouts/RootLayout";
import DashboardLayout from "../layouts/DashboardLayout";
import LoadingSpinner from "../components/LoadingSpinner";
import PrivateRoute from "./PrivateRoute";
import AdminRoute from "./AdminRoute";
import MemberRoute from "./MemberRoute";
import ErrorPage from "../pages/ErrorPage/ErrorPage";

const Home = lazy(() => import("../pages/Home/Home"));
const Login = lazy(() => import("../pages/Login/Login"));
const Register = lazy(() => import("../pages/Register/Register"));
const ResetPassword = lazy(() =>
  import("../pages/ResetPassword/ResetPassword")
);
const Forbidden = lazy(() => import("../pages/Forbidden/Forbidden"));
const Support = lazy(() => import("../pages/Support/Support"));
const CourtsPage = lazy(() => import("../pages/Courts/CourtsPage"));
const BlogDetails = lazy(() => import("../pages/Blog/BlogDetails"));

const DashboardHome = lazy(() =>
  import("../pages/Dashboard/DashboardHome/DashboardHome")
);
const Announcements = lazy(() =>
  import("../pages/Dashboard/common/Announcements")
);

// Admin
const ManageCourts = lazy(() =>
  import("../pages/Dashboard/AdminRoute/ManageCourts")
);
const AllUsers = lazy(() => import("../pages/Dashboard/AdminRoute/AllUsers"));
const ManageMembers = lazy(() =>
  import("../pages/Dashboard/AdminRoute/ManageMembers")
);
const ManageCoupons = lazy(() =>
  import("../pages/Dashboard/AdminRoute/ManageCoupons")
);
const ManageBookings = lazy(() =>
  import("../pages/Dashboard/AdminRoute/ManageBookings")
);
const ManageBookingsApproval = lazy(() =>
  import("../pages/Dashboard/AdminRoute/ManageBookingsApproval")
);
const MakeAnnouncements = lazy(() =>
  import("../pages/Dashboard/AdminRoute/MakeAnnouncements")
);

// Member
const PendingBookings = lazy(() =>
  import("../pages/Dashboard/MemberRoute/PendingBookings")
);
const ApprovedBookings = lazy(() =>
  import("../pages/Dashboard/MemberRoute/ApprovedBookings")
);
const ConfirmedBookings = lazy(() =>
  import("../pages/Dashboard/MemberRoute/ConfirmedBookings")
);
const PaymentPage = lazy(() =>
  import("../pages/Dashboard/MemberRoute/PaymentPage")
);
const PaymentHistory = lazy(() =>
  import("../pages/Dashboard/MemberRoute/PaymentHistory")
);

const withSuspense = (element) => (
  <Suspense fallback={<LoadingSpinner />}>{element}</Suspense>
);

const router = createBrowserRouter([
  // PUBLIC WEBSITE
  {
    path: "/",
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: withSuspense(<Home />) },
      { path: "courts", element: withSuspense(<CourtsPage />) },
      { path: "blogs/:id", element: withSuspense(<BlogDetails />) },
      { path: "support", element: withSuspense(<Support />) },
      { path: "forbidden", element: withSuspense(<Forbidden />) },
    ],
  },

  // AUTH PAGES (full-screen layout)
  {
    path: "/login",
    element: withSuspense(<Login />),
    errorElement: <ErrorPage />,
  },
  {
    path: "/register",
    element: withSuspense(<Register />),
    errorElement: <ErrorPage />,
  },
  {
    path: "/reset-password",
    element: withSuspense(<ResetPassword />),
    errorElement: <ErrorPage />,
  },

  // DASHBOARD
  {
    path: "/dashboard",
    element: (
      <PrivateRoute>
        <DashboardLayout />
      </PrivateRoute>
    ),
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: withSuspense(<DashboardHome />) },
      { path: "announcements", element: withSuspense(<Announcements />) },

      // Member / User
      {
        path: "pending-bookings",
        element: <PrivateRoute>{withSuspense(<PendingBookings />)}</PrivateRoute>,
      },
      {
        path: "approved-bookings",
        element: <MemberRoute>{withSuspense(<ApprovedBookings />)}</MemberRoute>,
      },
      {
        path: "confirmed-bookings",
        element: <MemberRoute>{withSuspense(<ConfirmedBookings />)}</MemberRoute>,
      },
      {
        path: "payment-page/:id",
        element: <MemberRoute>{withSuspense(<PaymentPage />)}</MemberRoute>,
      },
      {
        path: "payment-history",
        element: <MemberRoute>{withSuspense(<PaymentHistory />)}</MemberRoute>,
      },

      // Admin
      {
        path: "manage-courts",
        element: <AdminRoute>{withSuspense(<ManageCourts />)}</AdminRoute>,
      },
      {
        path: "manage-users",
        element: <AdminRoute>{withSuspense(<AllUsers />)}</AdminRoute>,
      },
      {
        path: "manage-members",
        element: <AdminRoute>{withSuspense(<ManageMembers />)}</AdminRoute>,
      },
      {
        path: "manage-bookings",
        element: <AdminRoute>{withSuspense(<ManageBookings />)}</AdminRoute>,
      },
      {
        path: "manage-bookings-approval",
        element: (
          <AdminRoute>{withSuspense(<ManageBookingsApproval />)}</AdminRoute>
        ),
      },
      {
        path: "manage-coupons",
        element: <AdminRoute>{withSuspense(<ManageCoupons />)}</AdminRoute>,
      },
      {
        path: "make-announcements",
        element: <AdminRoute>{withSuspense(<MakeAnnouncements />)}</AdminRoute>,
      },
    ],
  },

  // Catch-all 404 route
  {
    path: "*",
    element: <ErrorPage />,
  },
]);

export default router;
