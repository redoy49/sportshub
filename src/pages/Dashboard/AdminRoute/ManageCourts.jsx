import { useState, useRef, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2, Plus, X, Search } from "lucide-react";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import LoadingSpinner from "../../../components/LoadingSpinner";
import BulkActionBar from "../../../components/shared/BulkActionBar";
import fallbackPhoto from "../../../assets/squash.webp";
import { formatCurrency } from "../../../utils/formatters";

const EMPTY_FORM = { name: "", type: "", price: "", image: "", slots: "" };

const ManageCourts = () => {
  const axiosInstance = useAxiosSecure();
  const queryClient = useQueryClient();
  const dialogRef = useRef(null);

  const [editCourt, setEditCourt] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [isBulkBusy, setIsBulkBusy] = useState(false);

  const {
    data: courts = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["courts"],
    queryFn: async () => {
      const res = await axiosInstance.get("/courts");
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      setIsOpen(false);
    };

    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [isOpen]);

  const openAddModal = () => {
    setEditCourt(null);
    setFormData(EMPTY_FORM);
    setIsOpen(true);
    setTimeout(() => dialogRef.current?.showModal(), 0);
  };

  const openEditModal = (court) => {
    setEditCourt(court);
    setFormData({
      name: court.name || "",
      type: court.type || "",
      price: court.price ?? "",
      image: court.image || "",
      slots: Array.isArray(court.availableSlots)
        ? court.availableSlots.join(", ")
        : "",
    });
    setIsOpen(true);
    setTimeout(() => dialogRef.current?.showModal(), 0);
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Delete court?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#bf3b2e",
      cancelButtonColor: "#526056",
      confirmButtonText: "Delete",
    });

    if (result.isConfirmed) {
      try {
        await axiosInstance.delete(`/courts/${id}`);
        setSelectedIds((prev) => prev.filter((item) => item !== id));
        toast.success("Court deleted");
        queryClient.invalidateQueries({ queryKey: ["courts"] });
      } catch {
        toast.error("Delete failed");
      }
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const availableSlots = formData.slots
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const payload = {
      name: formData.name.trim(),
      type: formData.type.trim(),
      price: parseFloat(formData.price),
      image: formData.image.trim(),
      ...(availableSlots.length > 0 ? { availableSlots } : {}),
    };

    try {
      if (editCourt) {
        await axiosInstance.patch(`/courts/${editCourt._id}`, payload);
        toast.success("Court updated");
      } else {
        await axiosInstance.post("/courts", payload);
        toast.success("New court added");
      }
      queryClient.invalidateQueries({ queryKey: ["courts"] });
      dialogRef.current?.close();
    } catch {
      toast.error("Action failed");
    }
  };

  const filteredCourts = courts.filter((court) =>
    `${court.name || ""} ${court.type || ""}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  const visibleIds = filteredCourts.map((c) => c._id);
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

  const handleBulkDelete = async () => {
    const result = await Swal.fire({
      title: `Delete ${selectedIds.length} courts?`,
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#bf3b2e",
      cancelButtonColor: "#526056",
      confirmButtonText: "Yes, delete all",
    });
    if (!result.isConfirmed) return;

    setIsBulkBusy(true);
    const settled = await Promise.allSettled(
      selectedIds.map((id) => axiosInstance.delete(`/courts/${id}`))
    );
    const succeeded = settled.filter((r) => r.status === "fulfilled").length;
    const failed = settled.length - succeeded;

    setSelectedIds([]);
    setIsBulkBusy(false);
    queryClient.invalidateQueries({ queryKey: ["courts"] });

    if (failed === 0) {
      toast.success(`${succeeded} court${succeeded === 1 ? "" : "s"} deleted`);
    } else {
      toast.error(`${succeeded} deleted, ${failed} failed`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-2xl font-bold text-base-content">
            Manage courts
          </h1>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-accent text-accent-content text-xs font-semibold tabular-nums">
            {filteredCourts.length}{" "}
            {filteredCourts.length === 1 ? "court" : "courts"}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <label className="relative w-full sm:w-56">
            <span className="sr-only">Search courts</span>
            <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              placeholder="Search courts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-10 pl-9 pr-4 rounded-full border border-base-300 bg-white text-sm shadow-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </label>
          <button
            type="button"
            onClick={openAddModal}
            className="h-10 inline-flex items-center justify-center gap-2 px-5 rounded-full club-btn-primary text-sm font-semibold cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add court
          </button>
        </div>
      </div>

      <BulkActionBar
        count={selectedIds.length}
        onClear={() => setSelectedIds([])}
      >
        <button
          type="button"
          disabled={isBulkBusy}
          onClick={handleBulkDelete}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-full border border-base-300 bg-white text-error hover:bg-error/10 cursor-pointer disabled:opacity-50"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Delete selected
        </button>
      </BulkActionBar>

      {isLoading ? (
        <LoadingSpinner inline />
      ) : isError ? (
        <div className="club-card p-8 text-center text-sm text-error">
          Failed to load courts.
        </div>
      ) : filteredCourts.length === 0 ? (
        <div className="club-card p-10 text-center space-y-3">
          <p className="text-sm text-ink-muted">
            {courts.length === 0
              ? "No courts found. Add your first court to get started."
              : "No courts match your search."}
          </p>
          {courts.length === 0 && (
            <button
              type="button"
              onClick={openAddModal}
              className="px-5 py-2 rounded-full club-btn-primary text-xs font-semibold cursor-pointer"
            >
              Add court
            </button>
          )}
        </div>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-label="Courts management table"
          className="club-table-wrap"
        >
          <table className="table w-full">
            <thead className="bg-base-200/80 text-base-content/80 text-xs uppercase tracking-wide sticky top-0 z-10">
              <tr>
                <th className="w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all courts"
                    checked={allVisibleSelected}
                    onChange={toggleAll}
                    className="checkbox checkbox-sm checkbox-primary"
                  />
                </th>
                <th>Image</th>
                <th>Name</th>
                <th>Type</th>
                <th>Slots</th>
                <th>Price / hr</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCourts.map((court) => {
                const checked = selectedIds.includes(court._id);
                return (
                <tr
                  key={court._id}
                  className={`transition-colors ${
                    checked ? "bg-club-100/50" : "hover:bg-club-50/70"
                  }`}
                >
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`Select ${court.name || court.type}`}
                      checked={checked}
                      onChange={() => toggleOne(court._id)}
                      className="checkbox checkbox-sm checkbox-primary"
                    />
                  </td>
                  <td>
                    <img
                      src={court.image || fallbackPhoto}
                      alt={court.name || court.type}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = fallbackPhoto;
                      }}
                      className="w-20 h-14 rounded-lg object-cover border border-base-300"
                    />
                  </td>
                  <td className="font-medium text-base-content whitespace-nowrap">
                    {court.name || "—"}
                  </td>
                  <td>
                    <span className="px-2.5 py-1 rounded-full bg-base-200 text-xs font-medium text-base-content/80 whitespace-nowrap">
                      {court.type || "—"}
                    </span>
                  </td>
                  <td>
                    {court.availableSlots?.length ? (
                      <span className="px-2.5 py-1 rounded-full bg-club-100 text-primary text-xs font-semibold tabular-nums whitespace-nowrap">
                        {court.availableSlots.length}{" "}
                        {court.availableSlots.length === 1 ? "slot" : "slots"}
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-base-200 text-ink-muted text-xs font-medium whitespace-nowrap">
                        No slots
                      </span>
                    )}
                  </td>
                  <td className="text-primary font-semibold tabular-nums whitespace-nowrap">
                    {formatCurrency(court.price)}
                  </td>
                  <td>
                    <div className="flex gap-2 justify-center">
                      <button
                        type="button"
                        onClick={() => openEditModal(court)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full club-btn-primary cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(court._id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full border border-base-300 bg-white text-error hover:bg-error/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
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

      {isOpen && (
        <dialog
          ref={dialogRef}
          closedby="any"
          aria-labelledby="court-modal-title"
          className="modal"
        >
          <div className="modal-box max-w-md rounded-2xl bg-base-100 border border-base-300 p-6">
            <div className="flex items-center justify-between mb-5">
              <h2
                id="court-modal-title"
                className="font-display text-xl font-bold text-base-content"
              >
                {editCourt ? "Update court" : "Add new court"}
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => dialogRef.current?.close()}
                className="w-8 h-8 rounded-full border border-base-300 bg-white flex items-center justify-center text-ink-muted hover:text-base-content cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-3.5">
              <input
                type="text"
                placeholder="Court name"
                value={formData.name}
                required
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl border border-base-300 bg-white text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <input
                type="text"
                placeholder="Sport type (e.g. Badminton)"
                value={formData.type}
                required
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl border border-base-300 bg-white text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <input
                type="number"
                min={0}
                step="any"
                placeholder="Hourly price"
                value={formData.price}
                required
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl border border-base-300 bg-white text-sm tabular-nums focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <input
                type="url"
                placeholder="Image URL"
                value={formData.image}
                required
                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl border border-base-300 bg-white text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <input
                type="text"
                placeholder="Slots (comma separated, e.g. 08:00 AM, 09:00 AM)"
                value={formData.slots}
                onChange={(e) => setFormData({ ...formData, slots: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl border border-base-300 bg-white text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => dialogRef.current?.close()}
                  className="px-5 py-2 rounded-full border border-base-300 bg-white text-sm font-medium text-ink-muted hover:text-base-content cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-full club-btn-primary text-sm font-semibold cursor-pointer"
                >
                  {editCourt ? "Save changes" : "Add court"}
                </button>
              </div>
            </form>
          </div>
        </dialog>
      )}
    </div>
  );
};

export default ManageCourts;
