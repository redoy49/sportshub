import { useState, useEffect } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, ArrowRight, Clock, Calendar, Share2, Check } from "lucide-react";
import toast from "react-hot-toast";
import { blogPosts } from "../../data/blogs";
import fallbackPhoto from "../../assets/squash.webp";

const BlogDetails = () => {
  const { id } = useParams();
  const [copied, setCopied] = useState(false);

  const post = blogPosts.find((p) => String(p.id) === String(id));
  const relatedPosts = blogPosts
    .filter((p) => String(p.id) !== String(id))
    .slice(0, 3);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success("Article link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link");
    }
  };

  if (!post) {
    return (
      <section className="pt-28 pb-24 bg-base-100 min-h-[65vh] flex items-center">
        <div className="max-w-lg mx-auto px-4 text-center space-y-4">
          <h1 className="font-display text-3xl font-bold text-base-content">
            Article not found
          </h1>
          <p className="text-sm sm:text-base text-ink-muted">
            The blog post you are looking for does not exist or may have moved.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold club-btn-primary"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to home
          </Link>
        </div>
      </section>
    );
  }

  return (
    <article className="pt-24 sm:pt-28 pb-20 lg:pb-24 bg-base-100">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Top back navigation (full container width) */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <Link
            to="/#blogs"
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium border border-base-300 bg-white text-base-content shadow-xs hover:border-primary/60 hover:text-primary transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to blogs
          </Link>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium border border-base-300 bg-white text-base-content shadow-xs hover:border-primary/60 hover:text-primary transition cursor-pointer"
          >
            {copied ? (
              <Check className="w-4 h-4 text-success" />
            ) : (
              <Share2 className="w-4 h-4" />
            )}
            {copied ? "Copied" : "Share"}
          </button>
        </div>

        {/* Full-width Header + 2-column content layout */}
        <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] gap-10 xl:gap-14 items-start">
          {/* Main Column */}
          <div className="min-w-0 space-y-8">
            <header className="space-y-5">
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-ink-muted">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-club-100 text-primary font-semibold">
                  {post.category}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {post.date}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {post.readTime}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-base-content leading-[1.1] tracking-[-0.025em]">
                {post.title}
              </h1>

              <p className="text-base sm:text-lg text-ink-muted leading-relaxed max-w-3xl">
                {post.excerpt}
              </p>

              <p className="text-xs font-medium text-ink-muted pt-1">
                By <span className="text-base-content">{post.author}</span>
              </p>
            </header>

            {/* Hero image */}
            <div className="aspect-[16/9] w-full overflow-hidden rounded-3xl border border-base-300 bg-base-200 shadow-xs">
              <img
                src={post.image}
                alt={post.title}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = fallbackPhoto;
                }}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Article body */}
            <div className="space-y-5 text-[15px] sm:text-base lg:text-[17px] text-base-content/90 leading-[1.85] max-w-[78ch]">
              {post.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>

          {/* Sticky Right Sidebar */}
          <aside className="lg:sticky lg:top-24 space-y-5">
            {/* Dark Book CTA Card */}
            <div className="rounded-3xl bg-[#0f172a] text-white p-6 space-y-4 relative overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 w-44 h-44 rounded-full bg-[#4f8a4f]/30 blur-3xl"
              />
              <div className="relative z-10 space-y-2">
                <h2 className="font-display text-xl font-bold leading-snug">
                  Ready to play your next match?
                </h2>
                <p className="text-sm text-gray-300 leading-relaxed">
                  Browse live badminton, tennis, basketball, and squash court slots.
                </p>
              </div>
              <Link
                to="/courts"
                className="relative z-10 w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold club-btn-primary"
              >
                Book a court
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Article Meta Card */}
            <div className="club-card p-5 space-y-4">
              <h3 className="font-display text-sm font-bold text-base-content">
                Article details
              </h3>
              <dl className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-ink-muted">Category</dt>
                  <dd className="font-semibold text-primary">{post.category}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-ink-muted">Published</dt>
                  <dd className="font-medium text-base-content">{post.date}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-ink-muted">Read time</dt>
                  <dd className="font-medium text-base-content">{post.readTime}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-ink-muted">Author</dt>
                  <dd className="font-medium text-base-content">{post.author}</dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={handleShare}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold border border-base-300 bg-white text-base-content hover:border-primary/60 hover:text-primary transition cursor-pointer"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-success" />
                ) : (
                  <Share2 className="w-4 h-4" />
                )}
                {copied ? "Link copied" : "Copy article link"}
              </button>
            </div>
          </aside>
        </div>

        {/* Full-width Related Articles */}
        <section className="mt-16 pt-12 border-t border-base-300/80">
          <div className="flex items-end justify-between gap-4 mb-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-base-content">
              More from SportsHub
            </h2>
            <Link
              to="/#blogs"
              className="text-sm font-semibold text-primary hover:underline shrink-0"
            >
              View all
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedPosts.map((item) => (
              <Link
                key={item.id}
                to={`/blogs/${item.id}`}
                className="group club-card club-card-interactive overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-base-200">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = fallbackPhoto;
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                    <span className="font-semibold text-primary">
                      {item.category}
                    </span>
                    <span>{item.readTime}</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold text-base-content leading-snug group-hover:text-primary transition">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-ink-muted line-clamp-2">
                    {item.excerpt}
                  </p>
                  <p className="mt-auto pt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                    Read article
                    <ArrowRight className="w-3.5 h-3.5 transition group-hover:translate-x-1" />
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
};

export default BlogDetails;
