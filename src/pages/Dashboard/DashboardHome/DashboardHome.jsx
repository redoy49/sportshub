import { lazy, Suspense } from "react";
import LoadingSpinner from "../../../components/LoadingSpinner";
import Forbidden from "../../Forbidden/Forbidden";
import useUserRole from "../../../hooks/useRole";

const UserProfile = lazy(() => import("../UserRoute/UserProfile"));
const MemberProfile = lazy(() => import("../MemberRoute/MemberProfile"));
const AdminProfile = lazy(() => import("../AdminRoute/AdminProfile"));

const DashboardHome = () => {
  const { role, roleLoading } = useUserRole();

  if (roleLoading) return <LoadingSpinner inline />;

  let content = <Forbidden />;
  if (role === "user") content = <UserProfile />;
  else if (role === "member") content = <MemberProfile />;
  else if (role === "admin") content = <AdminProfile />;

  return <Suspense fallback={<LoadingSpinner inline />}>{content}</Suspense>;
};

export default DashboardHome;
