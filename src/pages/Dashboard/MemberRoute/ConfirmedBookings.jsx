import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import useAuth from "../../../hooks/useAuth";
import LoadingSpinner from "../../../components/LoadingSpinner";
import { formatCurrency, formatDate } from "../../../utils/formatters";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "upcoming", label: "Upcoming" },
  { key: "past", label: "Past" },
];

const ConfirmedBookings = () => {
  const axiosSecure = useAxiosSecure();
  const { user } = useAuth();
  const [filter, setFilter] = useState("all");

  const {
    data: bookings = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["confirmed-bookings", user?.email],
    enabled: !!user?.email,
    queryFn: async () => {
      const res = await axiosSecure.get("/bookings/confirmed", {
        params: { email: user.email },
      });
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const todayISO = new Date().toISOString().split("T")[0];
  const filteredBookings = bookings.filter((b) => {
    if (filter === "all") return true;
    const dateISO = String(b.date || "").slice(0, 10);
    if (!dateISO) return filter === "upcoming";
    return filter === "upcoming" ? dateISO >= todayISO : dateISO < todayISO;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-base-content">
            Confirmed bookings
          </h1>
          <p className="text-sm text-ink-muted tabular-nums">
            {filteredBookings.length}{" "}
            {filteredBookings.length === 1 ? "session" : "sessions"}
          </p>
        </div>

        <div className="inline-flex p-1 rounded-full border border-base-300 bg-base-200/70 self-start sm:self-auto">
          {FILTERS.map((item) => {
            const active = filter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "bg-primary text-white shadow-xs"
                    : "text-ink-muted hover:text-base-content"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner inline />
      ) : isError ? (
        <div className="club-card p-8 text-center text-sm text-error">
          Failed to load confirmed bookings.
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="club-card p-10 text-center text-sm text-ink-muted">
          {bookings.length === 0
            ? "No confirmed bookings yet."
            : `No ${filter} bookings found.`}
        </div>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-label="Confirmed bookings table"
          className="club-table-wrap"
        >
          <table className="table w-full">
            <thead className="bg-base-200/80 text-base-content/80 text-xs uppercase tracking-wide sticky top-0 z-10">
              <tr>
                <th>#</th>
                <th>Court</th>
                <th>Date</th>
                <th>Slot</th>
                <th>Price</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map((booking, index) => (
                <tr key={booking._id} className="hover:bg-club-50/70 transition-colors">
                  <td className="text-ink-muted tabular-nums">{index + 1}</td>
                  <td className="font-medium text-base-content whitespace-nowrap">
                    {booking.courtName || "—"}
                  </td>
                  <td className="text-ink-muted text-sm tabular-nums whitespace-nowrap">
                    {formatDate(booking.date)}
                  </td>
                  <td className="text-ink-muted text-sm">
                    {booking.slots?.join(", ") || "N/A"}
                  </td>
                  <td className="text-primary font-semibold tabular-nums whitespace-nowrap">
                    {formatCurrency(booking.price)}
                  </td>
                  <td>
                    <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-accent text-accent-content capitalize whitespace-nowrap">
                      {booking.status || "confirmed"}
                    </span>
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

export default ConfirmedBookings;
