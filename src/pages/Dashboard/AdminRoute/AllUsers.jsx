import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import LoadingSpinner from "../../../components/LoadingSpinner";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import { formatDate } from "../../../utils/formatters";
import fallbackImage from "../../../assets/profileFallback.png";

const AllUsers = () => {
  const axiosSecure = useAxiosSecure();
  const [searchTerm, setSearchTerm] = useState("");

  const {
    data: users = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const res = await axiosSecure.get("/users");
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const q = searchTerm.trim().toLowerCase();
  const filteredUsers = users.filter((user) =>
    `${user.name || ""} ${user.email || ""}`.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-base-content">
            All users
          </h1>
          <p className="text-sm text-ink-muted tabular-nums">
            {filteredUsers.length}{" "}
            {filteredUsers.length === 1 ? "account" : "accounts"}
          </p>
        </div>

        <label className="relative w-full sm:w-72">
          <span className="sr-only">Search users</span>
          <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            placeholder="Search name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-full border border-base-300 bg-white text-sm shadow-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </label>
      </div>

      {isLoading ? (
        <LoadingSpinner inline />
      ) : isError ? (
        <div className="club-card p-8 text-center text-sm text-error">
          Error: {error.message}
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="club-card p-10 text-center text-sm text-ink-muted">
          No users match your search.
        </div>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-label="All users table"
          className="club-table-wrap"
        >
          <table className="table w-full">
            <thead className="bg-base-200/80 text-base-content/80 text-xs uppercase tracking-wide sticky top-0 z-10">
              <tr>
                <th>#</th>
                <th>User</th>
                <th>Role</th>
                <th>Created</th>
                <th>Last login</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user, index) => (
                <tr key={user._id} className="hover:bg-club-50/70 transition-colors">
                  <td className="text-ink-muted tabular-nums">{index + 1}</td>
                  <td className="min-w-[220px]">
                    <div className="flex items-center gap-3">
                      <img
                        src={user.image || user.photoURL || fallbackImage}
                        alt={user.name || "User"}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = fallbackImage;
                        }}
                        className="w-9 h-9 rounded-full object-cover border border-base-300 bg-base-200 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-base-content truncate">
                          {user.name || "—"}
                        </p>
                        <p className="text-xs text-ink-muted break-all">
                          {user.email || "—"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize whitespace-nowrap ${
                        user.role === "admin"
                          ? "bg-accent text-accent-content"
                          : user.role === "member"
                            ? "bg-club-100 text-primary"
                            : "bg-base-200 text-ink-muted"
                      }`}
                    >
                      {user.role || "user"}
                    </span>
                  </td>
                  <td className="text-ink-muted text-sm tabular-nums whitespace-nowrap">
                    {formatDate(user.createdAt)}
                  </td>
                  <td className="text-ink-muted text-sm tabular-nums whitespace-nowrap">
                    {formatDate(user.lastLogin)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AllUsers;
