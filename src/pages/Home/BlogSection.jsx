import { useState, useRef, useEffect } from "react";
import { X } from "lucide-react";
import fallbackPhoto from "../../assets/squash.webp";

const blogPosts = [
  {
    id: 1,
    title: "The Future of Club Management",
    excerpt:
      "Discover how digital tools are transforming the way clubs operate and engage members.",
    body: "Modern sports clubs juggle dozens of players, overlapping evening prime-time slots, and league brackets every week. Moving reservations and approvals online removes double bookings, gives every player clear visibility into open courts, and lets club admins spend time improving facilities instead of chasing messages.",
    image:
      "https://img.freepik.com/free-photo/sports-tools_53876-138077.jpg?semt=ais_hybrid&w=740&q=80",
    date: "August 18, 2025",
  },
  {
    id: 2,
    title: "Top 5 Benefits of Booking Courts Online",
    excerpt:
      "Save time, reduce conflicts, and enjoy a seamless booking experience with online tools.",
    body: "With online booking, players check live availability before leaving home, reserve multiple consecutive slots for doubles matches, apply promotional coupons during payment, and revisit confirmed booking history anytime.",
    image:
      "https://images.unsplash.com/photo-1508609349937-5ec4ae374ebf?auto=format&fit=crop&w=900&q=80",
    date: "August 10, 2025",
  },
  {
    id: 3,
    title: "Engaging Your Club Members",
    excerpt:
      "From announcements to events, learn strategies to keep your community active and connected.",
    body: "Consistent communication turns casual visitors into regulars. Highlighting maintenance windows, open tournament sign-ups, and limited-time discount codes keeps every player checking back each week.",
    image:
      "https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=900&q=80",
    date: "August 05, 2025",
  },
  {
    id: 4,
    title: "How Sports Communities Grow Faster",
    excerpt:
      "Learn how modern sports clubs build strong communities and increase participation.",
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
    return () => dialog.removeEventListener("close", handleClose);
  }, [activePost]);

  const openPost = (post) => {
    setActivePost(post);
    setTimeout(() => dialogRef.current?.showModal(), 0);
  };

  return (
    <section className="relative py-24 bg-white overflow-hidden">
      {/* background glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 35%, rgba(162,203,139,0.20) 0%, rgba(199,234,187,0.10) 30%, transparent 65%)",
        }}
      />

      <div className="relative z-10 max-w-[1600px] mx-auto px-5 lg:px-8 xl:px-[8%]">
        {/* Section Title */}
        <div className="text-center mb-16">
          <span className="inline-block text-sm font-semibold text-[#84B179] bg-[#E8F5BD]/50 px-3 py-1 rounded-full">
            Insights &amp; Articles
          </span>

          <h2 className="mt-4 text-3xl sm:text-4xl font-bold text-gray-900">
            Latest Blogs
          </h2>

          <p className="mt-3 text-gray-600 max-w-xl mx-auto">
            Insights and tips to help you get the most out of your club.
          </p>

          <div className="mt-4 w-16 h-1 mx-auto rounded-full bg-gradient-to-r from-[#84B179] to-[#A2CB8B]" />
        </div>

        {/* Original 4-Column Blog Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {blogPosts.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => openPost(post)}
              className="group rounded-xl p-4 hover:bg-[#F8FFF5] transition text-left flex flex-col cursor-pointer"
            >
              {/* image */}
              <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-base-200">
                <img
                  src={post.image}
                  alt={post.title}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = fallbackPhoto;
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
              </div>

              {/* content */}
              <div className="mt-5 flex-1 flex flex-col">
                <p className="text-sm text-gray-500">{post.date}</p>

                <h3 className="mt-2 text-lg font-semibold text-gray-900 leading-snug group-hover:text-[#84B179] transition">
                  {post.title}
                </h3>

                <p className="mt-2 text-sm text-gray-600 line-clamp-3">
                  {post.excerpt}
                </p>

                {/* read more */}
                <p className="mt-auto pt-4 inline-flex items-center gap-x-1 text-sm font-semibold text-[#84B179]">
                  Read article
                  <svg
                    className="size-4 transition group-hover:translate-x-1"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="2"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Article Reader Dialog (prevents 404 on /blog/:id) */}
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
