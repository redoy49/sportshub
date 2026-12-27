const DashboardSkeleton = ({ rows = 5 }) => {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading data">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-2">
          <div className="h-7 w-48 rounded-full bg-base-200 animate-pulse" />
          <div className="h-4 w-64 rounded-full bg-base-200/70 animate-pulse" />
        </div>
        <div className="h-10 w-full sm:w-64 rounded-full bg-base-200 animate-pulse" />
      </div>

      <div className="club-card p-4 sm:p-5 space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="flex items-center justify-between gap-4 py-2.5 border-b border-base-200 last:border-0"
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-base-200 animate-pulse shrink-0" />
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="h-4 w-40 max-w-full rounded-full bg-base-200 animate-pulse" />
                <div className="h-3 w-56 max-w-full rounded-full bg-base-200/70 animate-pulse" />
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <div className="h-8 w-20 rounded-full bg-base-200 animate-pulse" />
              <div className="h-8 w-20 rounded-full bg-base-200/70 animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardSkeleton;
