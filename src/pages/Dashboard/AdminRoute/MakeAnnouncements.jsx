import { useState } from "react";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Megaphone, Pencil, Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import LoadingSpinner from "../../../components/LoadingSpinner";
import { formatDateTime } from "../../../utils/formatters";

const ManageAnnouncements = () => {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, setValue } = useForm();
  const [editing, setEditing] = useState(null);

  const { data: announcements = [], isLoading } = useQuery({
    queryKey: ["announcements"],
    queryFn: async () => {
      const res = await axiosSecure.get("/announcements");
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const { mutate: saveAnnouncement, isPending } = useMutation({
    mutationFn: async (announcement) => {
      if (editing) {
        return axiosSecure.patch(`/announcements/${editing._id}`, announcement);
      }
      return axiosSecure.post("/announcements", announcement);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
      Swal.fire(
        "Success",
        `Announcement ${editing ? "updated" : "published"} successfully.`,
        "success"
      );
      reset();
      setEditing(null);
    },
    onError: () => toast.error("Failed to save announcement"),
  });

  const { mutate: deleteAnnouncement } = useMutation({
    mutationFn: async (id) => axiosSecure.delete(`/announcements/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
      Swal.fire("Deleted", "Announcement deleted successfully.", "success");
    },
    onError: () => toast.error("Failed to delete announcement"),
  });

  const onSubmit = (data) => saveAnnouncement({ text: data.text.trim() });

  const handleEdit = (announcement) => {
    setEditing(announcement);
    setValue("text", announcement.text);
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: "Delete this announcement?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#bf3b2e",
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
    }).then((result) => {
      if (result.isConfirmed) deleteAnnouncement(id);
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-base-content">
          Club announcements
        </h1>
        <p className="text-sm text-ink-muted">
          Publish updates visible to all users and members.
        </p>
      </div>

      {/* Add / Edit Form */}
      <div className="club-card p-5 sm:p-6">
        <h2 className="flex items-center gap-2 font-display text-base font-semibold text-base-content mb-4">
          <Megaphone className="w-4 h-4 text-primary" />
          {editing ? "Update announcement" : "Post new announcement"}
        </h2>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            {...register("text", { required: true })}
            placeholder="Write an update for players..."
            className="flex-1 h-11 px-3.5 rounded-xl border border-base-300 bg-white text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <div className="flex gap-2">
            {editing && (
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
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
              {editing ? "Update" : "Publish"}
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      {isLoading ? (
        <LoadingSpinner inline />
      ) : announcements.length === 0 ? (
        <div className="club-card p-10 text-center text-sm text-ink-muted">
          No announcements yet.
        </div>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-label="Announcements management table"
          className="club-table-wrap"
        >
          <table className="table w-full">
            <thead className="bg-base-200/80 text-base-content/80 text-xs uppercase tracking-wide sticky top-0 z-10">
              <tr>
                <th>#</th>
                <th>Announcement</th>
                <th>Published</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {announcements.map((a, idx) => (
                <tr key={a._id} className="hover:bg-club-50/70 transition-colors">
                  <td className="text-ink-muted tabular-nums">{idx + 1}</td>
                  <td className="text-base-content font-medium break-words max-w-xl">
                    {a.text}
                  </td>
                  <td className="text-ink-muted text-xs tabular-nums whitespace-nowrap">
                    {formatDateTime(a.createdAt)}
                  </td>
                  <td>
                    <div className="flex gap-2 justify-center">
                      <button
                        type="button"
                        onClick={() => handleEdit(a)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full club-btn-primary cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(a._id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full border border-base-300 bg-white text-error hover:bg-error/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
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

export default ManageAnnouncements;
