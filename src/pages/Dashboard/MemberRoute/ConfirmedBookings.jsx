import { useQuery } from "@tanstack/react-query";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import useAuth from "../../../hooks/useAuth";
import LoadingSpinner from "../../../components/LoadingSpinner";
import { formatCurrency, formatDate } from "../../../utils/formatters";

const ConfirmedBookings = () => {
  const axiosSecure = useAxiosSecure();
  const { user } = useAuth();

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-base-content">
          Confirmed bookings
        </h1>
        <p className="text-sm text-ink-muted">
          Paid and locked-in court sessions.
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner inline />
      ) : isError ? (
        <div className="club-card p-8 text-center text-sm text-error">
          Failed to load confirmed bookings.
        </div>
      ) : bookings.length === 0 ? (
        <div className="club-card p-10 text-center text-sm text-ink-muted">
          No confirmed bookings yet.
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
              {bookings.map((booking, index) => (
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
