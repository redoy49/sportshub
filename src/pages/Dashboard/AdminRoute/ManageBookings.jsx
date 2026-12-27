import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import LoadingSpinner from "../../../components/LoadingSpinner";
import { formatCurrency, formatDate } from "../../../utils/formatters";

const ManageBookings = () => {
  const [search, setSearch] = useState("");
  const axiosSecure = useAxiosSecure();

  const { data: bookings = [], isLoading, isError } = useQuery({
    queryKey: ["admin-confirmed-bookings"],
    queryFn: async () => {
      const res = await axiosSecure.get("/bookings/confirmed");
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const q = search.trim().toLowerCase();
  const filteredBookings = bookings.filter((booking) =>
    `${booking.courtName || ""} ${booking.userEmail || ""}`
      .toLowerCase()
      .includes(q)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-base-content">
            Confirmed bookings
          </h1>
          <p className="text-sm text-ink-muted tabular-nums">
            {filteredBookings.length}{" "}
            {filteredBookings.length === 1 ? "booking" : "bookings"}
          </p>
        </div>

        <label className="relative w-full sm:w-72">
          <span className="sr-only">Search confirmed bookings</span>
          <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            placeholder="Search court or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-full border border-base-300 bg-white text-sm shadow-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </label>
      </div>

      {isLoading ? (
        <LoadingSpinner inline />
      ) : isError ? (
        <div className="club-card p-8 text-center text-sm text-error">
          Failed to load confirmed bookings.
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="club-card p-10 text-center text-sm text-ink-muted">
          No confirmed bookings found.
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
                <th>Email</th>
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
                  <td className="text-ink-muted text-sm break-all min-w-[180px]">
                    {booking.userEmail || "—"}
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

export default ManageBookings;
