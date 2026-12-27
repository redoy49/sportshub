import { Link } from "react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2, ArrowRight } from "lucide-react";
import Swal from "sweetalert2";
import useAuth from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import LoadingSpinner from "../../../components/LoadingSpinner";
import { formatCurrency, formatDate, formatDateTime } from "../../../utils/formatters";

const PendingBookings = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();

  const {
    data: pendingBookings = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["pending-bookings", user?.email],
    enabled: !!user?.email,
    queryFn: async () => {
      const res = await axiosSecure.get("/bookings/pending", {
        params: { email: user.email },
      });
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (id) => axiosSecure.delete(`/bookings/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["pending-bookings", user?.email],
      });
      Swal.fire("Cancelled", "Booking has been cancelled.", "success");
    },
    onError: () => {
      Swal.fire("Error", "Failed to cancel the booking.", "error");
    },
  });

  const handleCancel = (id) => {
    Swal.fire({
      title: "Cancel booking?",
      text: "This pending request will be removed.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#bf3b2e",
      cancelButtonColor: "#526056",
      confirmButtonText: "Yes, cancel",
    }).then((result) => {
      if (result.isConfirmed) cancelMutation.mutate(id);
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-base-content">
          Pending bookings
        </h1>
        <p className="text-sm text-ink-muted">
          Requests awaiting admin approval before payment.
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner inline />
      ) : isError ? (
        <div className="club-card p-8 text-center text-sm text-error">
          Failed to load bookings: {error?.message}
        </div>
      ) : pendingBookings.length === 0 ? (
        <div className="club-card p-10 text-center space-y-4">
          <p className="text-sm text-ink-muted">No pending bookings found.</p>
          <Link
            to="/courts"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full club-btn-primary text-xs font-semibold"
          >
            Book a court
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-label="Pending bookings table"
          className="club-table-wrap"
        >
          <table className="table w-full">
            <thead className="bg-base-200/80 text-base-content/80 text-xs uppercase tracking-wide sticky top-0 z-10">
              <tr>
                <th>Court</th>
                <th>Date</th>
                <th>Slot</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Price</th>
                <th className="text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {pendingBookings.map((booking) => (
                <tr key={booking._id} className="hover:bg-club-50/70 transition-colors">
                  <td className="font-medium text-base-content whitespace-nowrap">
                    {booking.courtName || "—"}
                  </td>
                  <td className="text-ink-muted text-sm tabular-nums whitespace-nowrap">
                    {formatDate(booking.date)}
                  </td>
                  <td className="text-ink-muted text-sm">
                    {booking.slots?.join(", ") || "N/A"}
                  </td>
                  <td className="text-ink-muted text-xs tabular-nums whitespace-nowrap">
                    {formatDateTime(booking.createdAt)}
                  </td>
                  <td>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-warning/15 text-warning-content border border-warning/30 text-xs font-semibold whitespace-nowrap">
                      Awaiting approval
                    </span>
                  </td>
                  <td className="text-primary font-semibold tabular-nums whitespace-nowrap">
                    {formatCurrency(booking.price)}
                  </td>
                  <td className="text-center">
                    <button
                      type="button"
                      onClick={() => handleCancel(booking._id)}
                      disabled={cancelMutation.isPending}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full border border-base-300 bg-white text-error hover:bg-error/10 cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Cancel
                    </button>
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

export default PendingBookings;
