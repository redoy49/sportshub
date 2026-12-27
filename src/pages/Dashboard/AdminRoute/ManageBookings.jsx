import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Download } from "lucide-react";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import LoadingSpinner from "../../../components/LoadingSpinner";
import BulkActionBar from "../../../components/shared/BulkActionBar";
import fallbackImage from "../../../assets/profileFallback.png";
import { formatCurrency, formatDate } from "../../../utils/formatters";

const ManageBookings = () => {
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const axiosSecure = useAxiosSecure();

  const { data: bookings = [], isLoading, isError } = useQuery({
    queryKey: ["admin-confirmed-bookings"],
    queryFn: async () => {
      const res = await axiosSecure.get("/bookings/confirmed");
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

  const q = search.trim().toLowerCase();
  const filteredBookings = bookings.filter((booking) => {
    const player = userMap.get((booking.userEmail || "").toLowerCase());
    return `${player?.name || ""} ${booking.courtName || ""} ${
      booking.userEmail || ""
    }`
      .toLowerCase()
      .includes(q);
  });

  const handleExportCSV = (list = filteredBookings) => {
    const header = ["Player", "Email", "Court", "Date", "Slots", "Price", "Status"];
    const rows = list.map((b) => {
      const player = userMap.get((b.userEmail || "").toLowerCase());
      return [
        `"${(player?.name || "Player").replaceAll('"', '""')}"`,
        `"${(b.userEmail || "").replaceAll('"', '""')}"`,
        `"${(b.courtName || "").replaceAll('"', '""')}"`,
        `"${formatDate(b.date)}"`,
        `"${(b.slots?.join(", ") || "").replaceAll('"', '""')}"`,
        Number(b.price || 0),
        b.status || "confirmed",
      ].join(",");
    });
    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "confirmed-bookings.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const visibleIds = filteredBookings.map((b) => b._id);
  const allVisibleSelected =
    visibleIds.length > 0 &&
    visibleIds.every((id) => selectedIds.includes(id));

  const toggleAll = () => setSelectedIds(allVisibleSelected ? [] : visibleIds);
  const toggleOne = (id) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );

  const selectedBookings = filteredBookings.filter((b) =>
    selectedIds.includes(b._id)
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

        <div className="flex flex-col sm:flex-row gap-2.5">
          <label className="relative w-full sm:w-64">
            <span className="sr-only">Search confirmed bookings</span>
            <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              placeholder="Search player, court or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-10 pl-10 pr-4 rounded-full border border-base-300 bg-white text-sm shadow-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </label>
          <button
            type="button"
            onClick={() => handleExportCSV(filteredBookings)}
            disabled={filteredBookings.length === 0}
            className="h-10 inline-flex items-center justify-center gap-1.5 px-4 rounded-full border border-base-300 bg-white text-xs font-semibold text-base-content hover:border-primary/50 hover:text-primary disabled:opacity-40 cursor-pointer shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      <BulkActionBar
        count={selectedBookings.length}
        onClear={() => setSelectedIds([])}
      >
        <button
          type="button"
          onClick={() => handleExportCSV(selectedBookings)}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-full club-btn-primary cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Export selected CSV
        </button>
      </BulkActionBar>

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
                <th className="w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all confirmed bookings"
                    checked={allVisibleSelected}
                    onChange={toggleAll}
                    className="checkbox checkbox-sm checkbox-primary"
                  />
                </th>
                <th>#</th>
                <th>Player</th>
                <th>Court</th>
                <th>Date</th>
                <th>Slot</th>
                <th>Price</th>
                <th>Status</th>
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
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ManageBookings;
