import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, X, Search } from "lucide-react";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import DashboardSkeleton from "../../../components/shared/DashboardSkeleton";
import BulkActionBar from "../../../components/shared/BulkActionBar";
import fallbackImage from "../../../assets/profileFallback.png";
import { formatCurrency, formatDate } from "../../../utils/formatters";

const ManageBookingsApproval = () => {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [isBulkBusy, setIsBulkBusy] = useState(false);

  const {
    data: bookings = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["pending-bookings"],
    refetchInterval: 30_000,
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
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["pending-bookings"] });
      const previous = queryClient.getQueryData(["pending-bookings"]);
      queryClient.setQueryData(["pending-bookings"], (old = []) =>
        Array.isArray(old) ? old.filter((b) => b._id !== id) : []
      );
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      return { previous };
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(["pending-bookings"], ctx.previous);
      }
      toast.error("Failed to approve booking");
    },
    onSuccess: () => {
      toast.success("Booking approved");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["pending-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["approved-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const rejectBooking = useMutation({
    mutationFn: async (id) => axiosSecure.patch(`/bookings/reject/${id}`),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["pending-bookings"] });
      const previous = queryClient.getQueryData(["pending-bookings"]);
      queryClient.setQueryData(["pending-bookings"], (old = []) =>
        Array.isArray(old) ? old.filter((b) => b._id !== id) : []
      );
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      return { previous };
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(["pending-bookings"], ctx.previous);
      }
      toast.error("Failed to reject booking");
    },
    onSuccess: () => {
      toast.success("Booking rejected");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["pending-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["approved-bookings"] });
    },
  });

  if (isLoading) return <DashboardSkeleton rows={5} />;

  if (isError) {
    return (
      <div className="club-card p-8 text-center space-y-3">
        <p className="text-sm text-ink-muted">
          Could not load pending bookings right now.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="px-5 py-2 rounded-full club-btn-primary text-xs font-semibold cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const isBusy =
    approveBooking.isPending || rejectBooking.isPending || isBulkBusy;
  const q = search.trim().toLowerCase();
  const filteredBookings = bookings.filter((booking) => {
    const player = userMap.get((booking.userEmail || "").toLowerCase());
    return `${player?.name || ""} ${booking.userEmail || ""} ${
      booking.courtName || ""
    }`
      .toLowerCase()
      .includes(q);
  });

  const visibleIds = filteredBookings.map((b) => b._id);
  const allVisibleSelected =
    visibleIds.length > 0 &&
    visibleIds.every((id) => selectedIds.includes(id));

  const toggleAll = () => {
    setSelectedIds(allVisibleSelected ? [] : visibleIds);
  };

  const toggleOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const runBulkAction = async (action) => {
    const label = action === "approve" ? "approve" : "reject";
    const result = await Swal.fire({
      title: `${label === "approve" ? "Approve" : "Reject"} ${selectedIds.length} bookings?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: label === "approve" ? "#4f8a4f" : "#bf3b2e",
      cancelButtonColor: "#526056",
      confirmButtonText: `Yes, ${label} all`,
    });
    if (!result.isConfirmed) return;

    setIsBulkBusy(true);
    const endpoint =
      action === "approve" ? "/bookings/approve/" : "/bookings/reject/";
    const settled = await Promise.allSettled(
      selectedIds.map((id) => axiosSecure.patch(`${endpoint}${id}`))
    );
    const succeeded = settled.filter((r) => r.status === "fulfilled").length;
    const failed = settled.length - succeeded;

    setSelectedIds([]);
    setIsBulkBusy(false);
    queryClient.invalidateQueries({ queryKey: ["pending-bookings"] });
    queryClient.invalidateQueries({ queryKey: ["approved-bookings"] });
    queryClient.invalidateQueries({ queryKey: ["members"] });
    queryClient.invalidateQueries({ queryKey: ["users"] });

    if (failed === 0) {
      toast.success(`${succeeded} booking${succeeded === 1 ? "" : "s"} ${label}d`);
    } else {
      toast.error(`${succeeded} ${label}d, ${failed} failed`);
    }
  };

  return (
    <div className="space-y-5">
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

      <BulkActionBar
        count={selectedIds.length}
        onClear={() => setSelectedIds([])}
      >
        <button
          type="button"
          disabled={isBusy}
          onClick={() => runBulkAction("approve")}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-full club-btn-primary cursor-pointer disabled:opacity-50"
        >
          <Check className="w-3.5 h-3.5" />
          Approve selected
        </button>
        <button
          type="button"
          disabled={isBusy}
          onClick={() => runBulkAction("reject")}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-full border border-base-300 bg-white text-error hover:bg-error/10 cursor-pointer disabled:opacity-50"
        >
          <X className="w-3.5 h-3.5" />
          Reject selected
        </button>
      </BulkActionBar>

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
                <th className="w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all pending bookings"
                    checked={allVisibleSelected}
                    onChange={toggleAll}
                    className="checkbox checkbox-sm checkbox-primary"
                  />
                </th>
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
                const checked = selectedIds.includes(booking._id);
                return (
                  <tr
                    key={booking._id}
                    className={`transition-colors ${
                      checked ? "bg-club-100/50" : "hover:bg-club-50/70"
                    }`}
                  >
                    <td>
                      <input
                        type="checkbox"
                        aria-label={`Select booking for ${booking.courtName || booking.userEmail}`}
                        checked={checked}
                        onChange={() => toggleOne(booking._id)}
                        className="checkbox checkbox-sm checkbox-primary"
                      />
                    </td>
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
