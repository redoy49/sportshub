import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Pencil, Trash2, Tag, Copy, Check } from "lucide-react";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import DashboardSkeleton from "../../../components/shared/DashboardSkeleton";
import BulkActionBar from "../../../components/shared/BulkActionBar";

const ManageCoupons = () => {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, setValue } = useForm();
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isBulkBusy, setIsBulkBusy] = useState(false);

  const { data: coupons = [], isLoading } = useQuery({
    queryKey: ["coupons"],
    queryFn: async () => {
      const res = await axiosSecure.get("/coupons");
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const { mutate: saveCoupon, isPending } = useMutation({
    mutationFn: async (coupon) => {
      if (editingCoupon) {
        return axiosSecure.patch(`/coupons/${editingCoupon._id}`, coupon);
      }
      return axiosSecure.post("/coupons", coupon);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
      queryClient.invalidateQueries({ queryKey: ["public-coupons"] });
      Swal.fire(
        "Success",
        `Coupon ${editingCoupon ? "updated" : "added"} successfully.`,
        "success"
      );
      reset();
      setEditingCoupon(null);
    },
    onError: () => toast.error("Failed to save coupon"),
  });

  const { mutate: deleteCoupon } = useMutation({
    mutationFn: async (id) => axiosSecure.delete(`/coupons/${id}`),
    onSuccess: (_res, id) => {
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
      queryClient.invalidateQueries({ queryKey: ["public-coupons"] });
      Swal.fire("Deleted", "Coupon deleted successfully.", "success");
    },
    onError: () => toast.error("Failed to delete coupon"),
  });

  const onSubmit = (data) => {
    const description = data.description?.trim();
    saveCoupon({
      code: data.code.trim().toUpperCase(),
      discount: parseInt(data.discount, 10),
      ...(description ? { description } : {}),
    });
  };

  const handleEdit = (coupon) => {
    setEditingCoupon(coupon);
    setValue("code", coupon.code);
    setValue("discount", coupon.discount);
    setValue("description", coupon.description || "");
  };

  const handleCopy = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast.success(`Copied ${code}`);
      setTimeout(
        () => setCopiedCode((prev) => (prev === code ? null : prev)),
        2000
      );
    } catch {
      toast.error("Could not copy code");
    }
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: "Delete this coupon?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#bf3b2e",
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
    }).then((result) => {
      if (result.isConfirmed) deleteCoupon(id);
    });
  };

  const visibleIds = coupons.map((c) => c._id);
  const allVisibleSelected =
    visibleIds.length > 0 &&
    visibleIds.every((id) => selectedIds.includes(id));

  const toggleAll = () => setSelectedIds(allVisibleSelected ? [] : visibleIds);
  const toggleOne = (id) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );

  const handleBulkDelete = async () => {
    const result = await Swal.fire({
      title: `Delete ${selectedIds.length} coupons?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#bf3b2e",
      confirmButtonText: "Yes, delete all",
      cancelButtonText: "Cancel",
    });
    if (!result.isConfirmed) return;

    setIsBulkBusy(true);
    const settled = await Promise.allSettled(
      selectedIds.map((id) => axiosSecure.delete(`/coupons/${id}`))
    );
    const succeeded = settled.filter((r) => r.status === "fulfilled").length;
    const failed = settled.length - succeeded;

    setSelectedIds([]);
    setIsBulkBusy(false);
    queryClient.invalidateQueries({ queryKey: ["coupons"] });
    queryClient.invalidateQueries({ queryKey: ["public-coupons"] });

    if (failed === 0) {
      toast.success(`${succeeded} coupon${succeeded === 1 ? "" : "s"} deleted`);
    } else {
      toast.error(`${succeeded} deleted, ${failed} failed`);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-base-content">
          Manage coupons
        </h1>
        <p className="text-sm text-ink-muted">
          Create or update promotional discount codes for club members.
        </p>
      </div>

      {/* Form Card */}
      <div className="club-card p-5 sm:p-6">
        <h2 className="flex items-center gap-2 font-display text-base font-semibold text-base-content mb-4">
          <Tag className="w-4 h-4 text-primary" />
          {editingCoupon ? "Update coupon" : "Add new coupon"}
        </h2>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid sm:grid-cols-[1fr_140px_1.5fr_auto] gap-3"
        >
          <input
            {...register("code", { required: true })}
            placeholder="Code (e.g. PLAY20)"
            className="h-11 px-3.5 rounded-xl border border-base-300 bg-white text-sm uppercase focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <input
            {...register("discount", { required: true, min: 1, max: 100 })}
            type="number"
            min={1}
            max={100}
            placeholder="Discount %"
            className="h-11 px-3.5 rounded-xl border border-base-300 bg-white text-sm tabular-nums focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <input
            {...register("description")}
            placeholder="Description (optional, shown on Home)"
            className="h-11 px-3.5 rounded-xl border border-base-300 bg-white text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <div className="flex gap-2">
            {editingCoupon && (
              <button
                type="button"
                onClick={() => {
                  setEditingCoupon(null);
                  reset();
                }}
                className="h-11 px-5 rounded-full border border-base-300 bg-white text-sm font-medium text-ink-muted hover:text-base-content cursor-pointer"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={isPending}
              className="h-11 px-6 rounded-full club-btn-primary text-sm font-semibold whitespace-nowrap cursor-pointer"
            >
              {editingCoupon ? "Update" : "Add coupon"}
            </button>
          </div>
        </form>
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

      {/* Table */}
      {isLoading ? (
        <DashboardSkeleton rows={4} />
      ) : coupons.length === 0 ? (
        <div className="club-card p-10 text-center text-sm text-ink-muted">
          No coupons found.
        </div>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-label="Coupons table"
          className="club-table-wrap"
        >
          <table className="table w-full">
            <thead className="bg-base-200/80 text-base-content/80 text-xs uppercase tracking-wide sticky top-0 z-10">
              <tr>
                <th className="w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all coupons"
                    checked={allVisibleSelected}
                    onChange={toggleAll}
                    className="checkbox checkbox-sm checkbox-primary"
                  />
                </th>
                <th>#</th>
                <th>Code</th>
                <th>Discount</th>
                <th>Description</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon, idx) => {
                const checked = selectedIds.includes(coupon._id);
                return (
                <tr
                  key={coupon._id}
                  className={`transition-colors ${
                    checked ? "bg-club-100/50" : "hover:bg-club-50/70"
                  }`}
                >
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`Select coupon ${coupon.code}`}
                      checked={checked}
                      onChange={() => toggleOne(coupon._id)}
                      className="checkbox checkbox-sm checkbox-primary"
                    />
                  </td>
                  <td className="text-ink-muted tabular-nums">{idx + 1}</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => handleCopy(coupon.code)}
                      className="inline-flex items-center gap-1.5 font-semibold text-base-content bg-base-200 hover:bg-club-100 border border-base-300 px-3 py-1 rounded-full text-xs tracking-wide transition cursor-pointer"
                      title="Click to copy code"
                    >
                      <span className="font-mono">{coupon.code}</span>
                      {copiedCode === coupon.code ? (
                        <Check className="w-3.5 h-3.5 text-success" />
                      ) : (
                        <Copy className="w-3 h-3 text-ink-muted" />
                      )}
                    </button>
                  </td>
                  <td className="text-primary font-semibold tabular-nums whitespace-nowrap">
                    {coupon.discount}%
                  </td>
                  <td className="text-sm text-ink-muted max-w-xs truncate">
                    {coupon.description || "—"}
                  </td>
                  <td>
                    <div className="flex gap-2 justify-center">
                      <button
                        type="button"
                        onClick={() => handleEdit(coupon)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full club-btn-primary cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(coupon._id)}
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
    </div>
  );
};

export default ManageCoupons;
