import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import DashboardSkeleton from "../../../components/shared/DashboardSkeleton";
import BulkActionBar from "../../../components/shared/BulkActionBar";
import { formatDate } from "../../../utils/formatters";
import fallbackImage from "../../../assets/profileFallback.png";

const ManageMembers = () => {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [isBulkBusy, setIsBulkBusy] = useState(false);

  const {
    data: members = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["members"],
    queryFn: async () => {
      const res = await axiosSecure.get("/members");
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await axiosSecure.delete(`/members/${id}`);
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["members"] });
      const previous = queryClient.getQueryData(["members"]);
      queryClient.setQueryData(["members"], (old = []) =>
        Array.isArray(old) ? old.filter((m) => m._id !== id) : []
      );
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      return { previous };
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(["members"], ctx.previous);
      }
      toast.error("Failed to delete member");
    },
    onSuccess: () => {
      toast.success("Member removed");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const handleDelete = (id) => {
    Swal.fire({
      title: "Delete member?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#bf3b2e",
      cancelButtonColor: "#526056",
      confirmButtonText: "Delete",
    }).then((result) => {
      if (result.isConfirmed) deleteMutation.mutate(id);
    });
  };

  const q = search.trim().toLowerCase();
  const filteredMembers = members.filter((member) =>
    `${member.name || ""} ${member.email || ""}`.toLowerCase().includes(q)
  );

  const visibleIds = filteredMembers.map((m) => m._id);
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

  const handleBulkRemove = async () => {
    const result = await Swal.fire({
      title: `Remove ${selectedIds.length} members?`,
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#bf3b2e",
      cancelButtonColor: "#526056",
      confirmButtonText: "Yes, remove all",
    });
    if (!result.isConfirmed) return;

    setIsBulkBusy(true);
    const settled = await Promise.allSettled(
      selectedIds.map((id) => axiosSecure.delete(`/members/${id}`))
    );
    const succeeded = settled.filter((r) => r.status === "fulfilled").length;
    const failed = settled.length - succeeded;

    setSelectedIds([]);
    setIsBulkBusy(false);
    queryClient.invalidateQueries({ queryKey: ["members"] });

    if (failed === 0) {
      toast.success(`${succeeded} member${succeeded === 1 ? "" : "s"} removed`);
    } else {
      toast.error(`${succeeded} removed, ${failed} failed`);
    }
  };

  const isBusy = deleteMutation.isPending || isBulkBusy;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-base-content">
            Manage members
          </h1>
          <p className="text-sm text-ink-muted tabular-nums">
            {filteredMembers.length}{" "}
            {filteredMembers.length === 1 ? "member" : "members"}
          </p>
        </div>

        <label className="relative w-full sm:w-72">
          <span className="sr-only">Search members</span>
          <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            placeholder="Search member..."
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
          onClick={handleBulkRemove}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-full border border-base-300 bg-white text-error hover:bg-error/10 cursor-pointer disabled:opacity-50"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Remove selected
        </button>
      </BulkActionBar>

      {isLoading ? (
        <DashboardSkeleton rows={5} />
      ) : isError ? (
        <div className="club-card p-8 text-center text-sm text-error">
          Error: {error.message}
        </div>
      ) : filteredMembers.length === 0 ? (
        <div className="club-card p-10 text-center text-sm text-ink-muted">
          No members found.
        </div>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-label="Members table"
          className="club-table-wrap"
        >
          <table className="table w-full">
            <thead className="bg-base-200/80 text-base-content/80 text-xs uppercase tracking-wide sticky top-0 z-10">
              <tr>
                <th className="w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all members"
                    checked={allVisibleSelected}
                    onChange={toggleAll}
                    className="checkbox checkbox-sm checkbox-primary"
                  />
                </th>
                <th>#</th>
                <th>Member</th>
                <th>Joined</th>
                <th className="text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.map((member, index) => {
                const checked = selectedIds.includes(member._id);
                return (
                  <tr
                    key={member._id}
                    className={`transition-colors ${
                      checked ? "bg-club-100/50" : "hover:bg-club-50/70"
                    }`}
                  >
                    <td>
                      <input
                        type="checkbox"
                        aria-label={`Select ${member.name || member.email}`}
                        checked={checked}
                        onChange={() => toggleOne(member._id)}
                        className="checkbox checkbox-sm checkbox-primary"
                      />
                    </td>
                    <td className="text-ink-muted tabular-nums">{index + 1}</td>
                    <td className="min-w-[220px]">
                      <div className="flex items-center gap-3">
                        <img
                          src={member.image || member.photoURL || fallbackImage}
                          alt={member.name || "Member"}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = fallbackImage;
                          }}
                          className="w-9 h-9 rounded-full object-cover border border-base-300 bg-base-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-base-content truncate">
                            {member.name || "—"}
                          </p>
                          <p className="text-xs text-ink-muted break-all">
                            {member.email || "—"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="text-ink-muted text-sm tabular-nums whitespace-nowrap">
                      {formatDate(member.createdAt)}
                    </td>
                    <td className="text-center">
                      <button
                        type="button"
                        onClick={() => handleDelete(member._id)}
                        disabled={isBusy}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-base-300 bg-white text-error hover:bg-error/10 hover:border-error/40 transition cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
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

export default ManageMembers;
