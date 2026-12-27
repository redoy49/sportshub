import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, X, Search } from "lucide-react";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import LoadingSpinner from "../../../components/LoadingSpinner";
import fallbackImage from "../../../assets/profileFallback.png";
import { formatCurrency, formatDate } from "../../../utils/formatters";

const ManageBookingsApproval = () => {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ["pending-bookings"],
    queryFn: async () => {
      const res = await axiosSecure.get("/bookings/pending");
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const { data: users = [] } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const res = await axiosSecure.get("/users");
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const userMap = useMemo(() => {
    const map = new Map();
    for (const u of users) {
      if (u.email) map.set(u.email.toLowerCase(), u);
    }
    return map;
  }, [users]);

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
    onError: () => toast.error("Failed to approve booking"),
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
    onError: () => toast.error("Failed to reject booking"),
  });

  if (isLoading) return <LoadingSpinner inline />;

  const isBusy = approveBooking.isPending || rejectBooking.isPending;
  const q = search.trim().toLowerCase();
  const filteredBookings = bookings.filter((booking) => {
    const player = userMap.get((booking.userEmail || "").toLowerCase());
    return `${player?.name || ""} ${booking.userEmail || ""} ${
      booking.courtName || ""
    }`
      .toLowerCase()
      .includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-base-content">
            Booking approvals
          </h1>
          <p className="text-sm text-ink-muted tabular-nums">
            {filteredBookings.length} pending{" "}
            {filteredBookings.length === 1 ? "request" : "requests"}
          </p>
        </div>

        <label className="relative w-full sm:w-72">
          <span className="sr-only">Search pending bookings</span>
          <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            placeholder="Search player or court..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-full border border-base-300 bg-white text-sm shadow-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </label>
      </div>

      {filteredBookings.length === 0 ? (
        <div className="club-card p-10 text-center text-sm text-ink-muted">
          {bookings.length === 0
            ? "All caught up — no pending bookings right now."
            : "No pending bookings match your search."}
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
                <th>Player</th>
                <th>Court</th>
                <th>Slot</th>
                <th>Price</th>
                <th>Date</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map((booking, index) => {
                const player = userMap.get(
                  (booking.userEmail || "").toLowerCase()
                );
                return (
                  <tr
                    key={booking._id}
                    className="hover:bg-club-50/70 transition-colors"
                  >
                    <td className="text-ink-muted tabular-nums">{index + 1}</td>
                    <td className="min-w-[220px]">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            player?.image || player?.photoURL || fallbackImage
                          }
                          alt={player?.name || booking.userEmail || "Player"}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = fallbackImage;
                          }}
                          className="w-9 h-9 rounded-full object-cover border border-base-300 bg-base-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-base-content truncate">
                            {player?.name || "Player"}
                          </p>
                          <p className="text-xs text-ink-muted break-all">
                            {booking.userEmail || "—"}
                          </p>
                        </div>
                      </div>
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
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ManageBookingsApproval;
