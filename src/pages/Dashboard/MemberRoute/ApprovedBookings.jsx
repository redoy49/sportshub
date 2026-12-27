import { useNavigate } from "react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CreditCard, Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import useAuth from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import LoadingSpinner from "../../../components/LoadingSpinner";
import { formatCurrency, formatDate } from "../../../utils/formatters";

const ApprovedBookings = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const {
    data: approvedBookings = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["approved-bookings", user?.email],
    enabled: !!user?.email,
    queryFn: async () => {
      const res = await axiosSecure.get("/bookings/approved", {
        params: { email: user.email },
      });
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (id) => axiosSecure.delete(`/bookings/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["approved-bookings", user?.email],
      });
      Swal.fire("Cancelled!", "Your booking has been cancelled.", "success");
    },
    onError: () => {
      Swal.fire("Error", "Could not cancel booking.", "error");
    },
  });

  const handleCancel = (id) => {
    Swal.fire({
      title: "Cancel approved booking?",
      text: "This will release your reserved slot.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#bf3b2e",
      cancelButtonColor: "#526056",
      confirmButtonText: "Yes, cancel it",
    }).then((result) => {
      if (result.isConfirmed) cancelMutation.mutate(id);
    });
  };

  const totalDue = approvedBookings.reduce(
    (sum, b) => sum + Number(b.price || 0),
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-base-content">
            Approved bookings
          </h1>
          <p className="text-sm text-ink-muted">
            Complete payment to lock in your confirmed court slot.
          </p>
        </div>

        {approvedBookings.length > 0 && (
          <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-accent text-accent-content text-xs font-semibold tabular-nums self-start sm:self-auto">
            Total due: {formatCurrency(totalDue)}
          </span>
        )}
      </div>

      {isLoading ? (
        <LoadingSpinner inline />
      ) : isError ? (
        <div className="club-card p-8 text-center text-sm text-error">
          Error: {error?.message || "Something went wrong."}
        </div>
      ) : approvedBookings.length === 0 ? (
        <div className="club-card p-10 text-center text-sm text-ink-muted">
          No approved bookings awaiting payment.
        </div>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-label="Approved bookings table"
          className="club-table-wrap"
        >
          <table className="table w-full">
            <thead className="bg-base-200/80 text-base-content/80 text-xs uppercase tracking-wide sticky top-0 z-10">
              <tr>
                <th>Court</th>
                <th>Date</th>
                <th>Slot</th>
                <th>Price</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {approvedBookings.map((booking) => (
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
                  <td className="text-primary font-semibold tabular-nums whitespace-nowrap">
                    {formatCurrency(booking.price)}
                  </td>
                  <td>
                    <div className="flex gap-2 justify-center">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/dashboard/payment-page/${booking._id}`)
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-full club-btn-primary cursor-pointer"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        Pay
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCancel(booking._id)}
                        disabled={cancelMutation.isPending}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full border border-base-300 bg-white text-error hover:bg-error/10 cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Cancel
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

export default ApprovedBookings;
