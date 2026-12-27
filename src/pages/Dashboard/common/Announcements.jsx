import { Megaphone } from "lucide-react";
import useAnnouncements from "../../../hooks/useAnnouncements";
import LoadingSpinner from "../../../components/LoadingSpinner";
import { formatDateTime } from "../../../utils/formatters";

const Announcements = () => {
  const {
    data: announcements = [],
    isLoading,
    isError,
    error,
  } = useAnnouncements();

  if (isLoading) return <LoadingSpinner inline />;

  if (isError) {
    return (
      <div className="club-card p-8 text-center text-sm text-error">
        Failed to load announcements: {error.message}
      </div>
    );
  }

  const list = Array.isArray(announcements) ? announcements : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-base-content">
          Club announcements
        </h1>
        <p className="text-sm text-ink-muted">
          Latest schedules, events, and notices from club admins.
        </p>
      </div>

      {list.length === 0 ? (
        <div className="club-card p-10 text-center text-sm text-ink-muted">
          <Megaphone className="w-7 h-7 mx-auto mb-2 text-ink-muted/70" />
          No announcements posted yet.
        </div>
      ) : (
        <div className="grid gap-3">
          {list.map((a) => (
            <article key={a._id} className="club-card p-5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-club-100 border border-club-200 flex items-center justify-center shrink-0">
                <Megaphone className="w-4 h-4 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm sm:text-base text-base-content leading-relaxed break-words">
                  {a.text}
                </p>
                <p className="text-xs text-ink-muted mt-1.5 tabular-nums">
                  {formatDateTime(a.createdAt)}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Announcements;
