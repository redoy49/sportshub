import { useState, useRef, useEffect } from "react";
import { ArrowUpRight, X } from "lucide-react";
import SectionTitle from "../../components/shared/SectionTitle";
import fallbackPhoto from "../../assets/squash.webp";

const BLOG_POSTS = [
  {
    id: 1,
    title: "The future of local club management",
    excerpt:
      "How digital court calendars, automated approvals, and instant member alerts replace spreadsheets and double bookings.",
    body: "Modern sports clubs juggle dozens of players, overlapping evening prime-time slots, and league brackets every week. Moving reservations and approvals online removes double bookings, gives every player clear visibility into open courts, and lets club admins spend time improving facilities instead of chasing messages.",
    image:
      "https://img.freepik.com/free-photo/sports-tools_53876-138077.jpg?semt=ais_hybrid&w=740&q=80",
    date: "August 18, 2025",
  },
  {
    id: 2,
    title: "Five reasons players prefer online slot booking",
    excerpt:
      "Save travel time, lock in your squad's hour early, and keep every receipt in one place.",
    body: "With online booking, players check live availability before leaving home, reserve multiple consecutive slots for doubles matches, apply promotional coupons during payment, and revisit confirmed booking history anytime.",
    image:
      "https://images.unsplash.com/photo-1508609349937-5ec4ae374ebf?auto=format&fit=crop&w=900&q=80",
    date: "August 10, 2025",
  },
  {
    id: 3,
    title: "Keeping club members engaged between matches",
    excerpt:
      "Timely announcements, clear schedules, and seasonal promotions build stronger attendance.",
    body: "Consistent communication turns casual visitors into regulars. Highlighting maintenance windows, open tournament sign-ups, and limited-time discount codes keeps every player checking back each week.",
    image:
      "https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=900&q=80",
    date: "August 05, 2025",
  },
  {
    id: 4,
    title: "Growing a welcoming weekend sports community",
    excerpt:
      "Small habits—fair court rotation, beginner hours, and friendly ladders—drive retention.",
    body: "Strong sports clubs pair well-kept courts with open community rituals: mixed-level social nights, beginner clinics, and quick signup flows that make new players feel welcome from their first rally.",
    image:
      "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80",
    date: "July 30, 2025",
  },
];

const BlogSection = () => {
  const [activePost, setActivePost] = useState(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      setActivePost(null);
    };

    dialog.addEventListener("close", handleClose);

    // Safari fallback for closedby="any" light dismiss
    let cleanupFallback = () => {};
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      const onDown = (e) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e) => {
        if (pressedOutside && isOutside(e)) dialog.close();
      };
      dialog.addEventListener("pointerdown", onDown);
      dialog.addEventListener("pointerup", onUp);
      cleanupFallback = () => {
        dialog.removeEventListener("pointerdown", onDown);
        dialog.removeEventListener("pointerup", onUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupFallback();
    };
  }, [activePost]);

  const openPost = (post) => {
    setActivePost(post);
    setTimeout(() => dialogRef.current?.showModal(), 0);
  };

  const [leadPost, ...restPosts] = BLOG_POSTS;

  return (
    <section className="py-20 lg:py-24 bg-base-200/55 border-t border-base-300/70">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        <SectionTitle
          title="From the club journal"
          subtitle="Notes on court care, scheduling, and building active local leagues."
        />

        {/* Bento Journal Grid */}
        <div className="grid lg:grid-cols-12 gap-5 items-stretch">
          {/* Featured Lead Story */}
          <button
            type="button"
            onClick={() => openPost(leadPost)}
            className="lg:col-span-6 club-card club-card-interactive overflow-hidden text-left flex flex-col cursor-pointer group"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-base-200">
              <img
                src={leadPost.image}
                alt={leadPost.title}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = fallbackPhoto;
                }}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-300"
              />
              <span className="absolute top-3 left-3 bg-white/85 backdrop-blur-md text-base-content border border-white/60 px-2.5 py-1 text-xs rounded-full font-medium shadow-xs">
                Featured story
              </span>
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-ink-muted">
                  {leadPost.date}
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-base-content group-hover:text-primary transition-colors">
                  {leadPost.title}
                </h3>
                <p className="mt-2.5 text-sm text-ink-muted leading-relaxed">
                  {leadPost.excerpt}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
                Read article
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
          </button>

          {/* Compact Stacked Stories */}
          <div className="lg:col-span-6 grid gap-4">
            {restPosts.map((post) => (
              <button
                key={post.id}
                type="button"
                onClick={() => openPost(post)}
                className="club-card club-card-interactive p-4 flex gap-4 text-left items-center cursor-pointer group"
              >
                <img
                  src={post.image}
                  alt={post.title}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = fallbackPhoto;
                  }}
                  className="w-24 h-24 sm:w-28 sm:h-24 rounded-xl object-cover shrink-0 border border-base-300"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-ink-muted">{post.date}</p>
                  <h3 className="mt-1 font-display text-base sm:text-lg font-semibold text-base-content group-hover:text-primary transition-colors line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-ink-muted line-clamp-2">
                    {post.excerpt}
                  </p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-ink-muted group-hover:text-primary shrink-0 hidden sm:block" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Native Article Reader Dialog */}
      {activePost && (
        <dialog
          ref={dialogRef}
          closedby="any"
          aria-labelledby="article-dialog-title"
          className="modal"
        >
          <div className="modal-box max-w-xl p-0 overflow-hidden bg-base-100 border border-base-300 rounded-2xl">
            <div className="relative aspect-[16/9] bg-base-200">
              <img
                src={activePost.image}
                alt={activePost.title}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = fallbackPhoto;
                }}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                aria-label="Close article"
                onClick={() => dialogRef.current?.close()}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-base-100/90 border border-base-300 flex items-center justify-center text-base-content hover:bg-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 sm:p-7 space-y-3">
              <p className="text-xs font-medium text-ink-muted">
                {activePost.date}
              </p>
              <h1
                id="article-dialog-title"
                className="font-display text-2xl font-bold text-base-content"
              >
                {activePost.title}
              </h1>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                {activePost.body}
              </p>
              <form method="dialog" className="pt-4 flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-sm font-semibold club-btn-primary cursor-pointer"
                >
                  Close
                </button>
              </form>
            </div>
          </div>
        </dialog>
      )}
    </section>
  );
};

export default BlogSection;
