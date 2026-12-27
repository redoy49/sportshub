import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import Swal from "sweetalert2";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import LoadingSpinner from "../../../components/LoadingSpinner";
import { formatCurrency, formatDate } from "../../../utils/formatters";

const ManageBookingsApproval = () => {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ["pending-bookings"],
    queryFn: async () => {
      const res = await axiosSecure.get("/bookings/pending");
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const approveBooking = useMutation({
    mutationFn: async (id) => axiosSecure.patch(`/bookings/approve/${id}`),
    onSuccess: () => {
      Swal.fire({
        icon: "success",
        title: "Approved",
        text: "Booking approved successfully.",
        timer: 1800,
        showConfirmButton: false,
      });
      queryClient.invalidateQueries({ queryKey: ["pending-bookings"] });
    },
  });

  const rejectBooking = useMutation({
    mutationFn: async (id) => axiosSecure.patch(`/bookings/reject/${id}`),
    onSuccess: () => {
      Swal.fire({
        icon: "success",
        title: "Rejected",
        text: "Booking rejected successfully.",
        timer: 1800,
        showConfirmButton: false,
      });
      queryClient.invalidateQueries({ queryKey: ["pending-bookings"] });
    },
  });

  if (isLoading) return <LoadingSpinner inline />;

  const isBusy = approveBooking.isPending || rejectBooking.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-bold text-base-content">
            Booking approvals
          </h1>
          <p className="text-sm text-ink-muted tabular-nums">
            {bookings.length} pending{" "}
            {bookings.length === 1 ? "request" : "requests"}
          </p>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="club-card p-10 text-center text-sm text-ink-muted">
          All caught up — no pending bookings right now.
        </div>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-label="Pending booking approvals table"
          className="club-table-wrap"
        >
          <table className="table w-full">
            <thead className="bg-base-200/80 text-base-content/80 text-xs uppercase tracking-wide sticky top-0 z-10">
              <tr>
                <th>#</th>
                <th>User</th>
                <th>Court</th>
                <th>Slot</th>
                <th>Price</th>
                <th>Date</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking, index) => (
                <tr key={booking._id} className="hover:bg-club-50/70 transition-colors">
                  <td className="text-ink-muted tabular-nums">{index + 1}</td>
                  <td className="text-ink-muted text-sm break-all min-w-[180px]">
                    {booking.userEmail || "—"}
                  </td>
                  <td className="font-medium text-base-content whitespace-nowrap">
                    {booking.courtName || "—"}
                  </td>
                  <td className="text-ink-muted text-sm">
                    {booking.slots?.join(", ") || "N/A"}
                  </td>
                  <td className="text-primary font-semibold tabular-nums whitespace-nowrap">
                    {formatCurrency(booking.price)}
                  </td>
                  <td className="text-ink-muted text-sm tabular-nums whitespace-nowrap">
                    {formatDate(booking.date)}
                  </td>
                  <td>
                    <div className="flex gap-2 justify-center items-center">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => approveBooking.mutate(booking._id)}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold rounded-full club-btn-primary cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => rejectBooking.mutate(booking._id)}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold rounded-full border border-base-300 bg-white text-ink-muted hover:text-error hover:border-error/40 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </div>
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

export default ManageBookingsApproval;
