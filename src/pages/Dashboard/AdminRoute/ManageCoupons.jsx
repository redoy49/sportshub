import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Pencil, Trash2, Tag } from "lucide-react";
import Swal from "sweetalert2";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import LoadingSpinner from "../../../components/LoadingSpinner";

const ManageCoupons = () => {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, setValue } = useForm();
  const [editingCoupon, setEditingCoupon] = useState(null);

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
      Swal.fire(
        "Success",
        `Coupon ${editingCoupon ? "updated" : "added"} successfully.`,
        "success"
      );
      reset();
      setEditingCoupon(null);
    },
  });

  const { mutate: deleteCoupon } = useMutation({
    mutationFn: async (id) => axiosSecure.delete(`/coupons/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
      Swal.fire("Deleted", "Coupon deleted successfully.", "success");
    },
  });

  const onSubmit = (data) => {
    saveCoupon({
      code: data.code.trim().toUpperCase(),
      discount: parseInt(data.discount, 10),
    });
  };

  const handleEdit = (coupon) => {
    setEditingCoupon(coupon);
    setValue("code", coupon.code);
    setValue("discount", coupon.discount);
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

  return (
    <div className="space-y-6">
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
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            {...register("code", { required: true })}
            placeholder="Coupon code (e.g. PLAY20)"
            className="flex-[2] h-11 px-3.5 rounded-xl border border-base-300 bg-white text-sm uppercase focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <input
            {...register("discount", { required: true, min: 1, max: 100 })}
            type="number"
            min={1}
            max={100}
            placeholder="Discount %"
            className="flex-1 h-11 px-3.5 rounded-xl border border-base-300 bg-white text-sm tabular-nums focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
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

      {/* Table */}
      {isLoading ? (
        <LoadingSpinner inline />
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
                <th>#</th>
                <th>Code</th>
                <th>Discount</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon, idx) => (
                <tr key={coupon._id} className="hover:bg-club-50/70 transition-colors">
                  <td className="text-ink-muted tabular-nums">{idx + 1}</td>
                  <td>
                    <span className="font-semibold text-base-content bg-base-200 border border-base-300 px-2.5 py-1 rounded-lg text-xs tracking-wide">
                      {coupon.code}
                    </span>
                  </td>
                  <td className="text-primary font-semibold tabular-nums">
                    {coupon.discount}%
                  </td>
                  <td>
                    <div className="flex gap-2 justify-center">
                      <button
                        type="button"
                        onClick={() => handleEdit(coupon)}
                        aria-label={`Edit ${coupon.code}`}
                        className="p-2 rounded-full club-btn-primary cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(coupon._id)}
                        aria-label={`Delete ${coupon.code}`}
                        className="p-2 rounded-full border border-base-300 bg-white text-error hover:bg-error/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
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

export default ManageCoupons;
