import { X } from "lucide-react";

const BulkActionBar = ({ count, onClear, children }) => {
  if (count <= 0) return null;

  return (
    <div
      role="region"
      aria-label="Bulk actions"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-club-200 px-4 py-3 shadow-xs"
      style={{
        backgroundImage: "linear-gradient(90deg, #f3f9ee 0%, #e7f3dc 100%)",
      }}
    >
      <div className="flex items-center gap-2.5">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-primary text-white text-xs font-semibold tabular-nums">
          {count} selected
        </span>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-base-content cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          Clear
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
};

export default BulkActionBar;
