import { Link } from "react-router";
import { ChevronRight } from "lucide-react";
import { blogPosts } from "../../data/blogs";
import fallbackPhoto from "../../assets/squash.webp";

const BlogSection = () => {
  return (
    <section
      id="blogs"
      className="scroll-mt-16 relative py-14 lg:py-16 bg-base-100 overflow-hidden"
    >
      {/* background glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 35%, rgba(162,203,139,0.20) 0%, rgba(199,234,187,0.10) 30%, transparent 65%)",
        }}
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Section Title */}
        <div className="text-center mb-14">
          <span className="inline-block text-sm font-semibold text-primary bg-club-100 px-3 py-1 rounded-full">
            Insights &amp; Articles
          </span>

          <h2 className="mt-4 font-display text-3xl sm:text-4xl font-bold text-base-content">
            Latest Blogs
          </h2>

          <p className="mt-3 text-ink-muted max-w-xl mx-auto">
            Insights and tips to help you get the most out of your club.
          </p>

          <div className="mt-4 w-16 h-1 mx-auto rounded-full bg-gradient-to-r from-[#4f8a4f] to-[#8ec16d]" />
        </div>

        {/* Original 4-Column Blog Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {blogPosts.map((post) => (
            <Link
              key={post.id}
              to={`/blogs/${post.id}`}
              className="group rounded-2xl p-4 hover:bg-[#F8FFF5] transition text-left flex flex-col"
            >
              {/* image */}
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-base-200">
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
                <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-md text-xs font-semibold text-primary shadow-xs">
                  {post.category}
                </span>
              </div>

              {/* content */}
              <div className="mt-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                  <span>{post.date}</span>
                  <span>{post.readTime}</span>
                </div>

                <h3 className="mt-2 font-display text-lg font-semibold text-base-content leading-snug group-hover:text-primary transition">
                  {post.title}
                </h3>

                <p className="mt-2 text-sm text-ink-muted line-clamp-3">
                  {post.excerpt}
                </p>

                {/* read more */}
                <p className="mt-auto pt-4 inline-flex items-center gap-x-1 text-sm font-semibold text-primary">
                  Read article
                  <ChevronRight className="w-4 h-4 transition group-hover:translate-x-1" />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BlogSection;
