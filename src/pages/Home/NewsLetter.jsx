import { useState } from "react";
import { ArrowLeft, ArrowRight, LayoutGrid, Asterisk } from "lucide-react";
import toast from "react-hot-toast";
import fallbackImage from "../../assets/profileFallback.png";

const SUBSCRIBER_AVATARS = [
  "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=60",
];

const NewsletterSection = () => {
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success("Subscribed! Watch your inbox for club updates.");
    setEmail("");
  };

  return (
    <section className="py-14 lg:py-20 bg-base-100">
      <div className="max-w-[960px] mx-auto px-4 sm:px-6 text-center space-y-6">
        {/* Expressive Inline-Badge Display Headline */}
        <h2 className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-bold text-[#0f172a] leading-[1.2] tracking-[-0.03em]">
          <span className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
            <span>Book better</span>
            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-[#0f172a] text-accent shadow-xs align-middle"
            >
              <LayoutGrid className="w-5 h-5 sm:w-6 sm:h-6" />
            </span>
            <em className="font-bold italic">courts</em>
            <ArrowLeft
              aria-hidden="true"
              className="w-6 h-6 sm:w-8 sm:h-8 text-[#0f172a] hidden sm:inline-block"
            />
          </span>

          <br />

          <span className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-2 mt-1">
            <span>every week on</span>
            <Asterisk
              aria-hidden="true"
              className="w-7 h-7 sm:w-9 sm:h-9 text-primary stroke-[2.75]"
            />
            <span className="inline-flex items-center px-4 sm:px-5 py-0.5 rounded-full border-2 border-[#0f172a] bg-white leading-tight shadow-xs">
              SportsHub
            </span>
            <span>.</span>
          </span>
        </h2>

        <p className="text-sm sm:text-base text-ink-muted max-w-md mx-auto">
          Court openings, tournament dates, and member promos — delivered
          occasionally, zero spam.
        </p>

        {/* Pill Form (consistent #4F8A4F rounded-full primary button) */}
        <form
          onSubmit={handleSubmit}
          className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 max-w-lg mx-auto"
        >
          <label className="w-full flex-1 min-w-0">
            <span className="sr-only">Email address</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your e-mail"
              required
              className="w-full h-12 px-5 rounded-full border border-base-300 bg-white text-sm text-base-content placeholder:text-ink-muted/70 shadow-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition"
            />
          </label>

          <button
            type="submit"
            className="w-full sm:w-auto h-12 inline-flex items-center justify-center gap-2 px-7 rounded-full club-btn-primary text-sm font-semibold shrink-0 cursor-pointer"
          >
            Subscribe
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Social Proof Avatar Stack */}
        <div className="pt-1 inline-flex items-center justify-center gap-3">
          <div className="flex -space-x-2.5">
            {SUBSCRIBER_AVATARS.map((src, i) => (
              <img
                key={src}
                src={src}
                alt={`Club player ${i + 1}`}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = fallbackImage;
                }}
                className="w-8 h-8 rounded-full object-cover border-2 border-base-100 shadow-xs bg-base-200"
              />
            ))}
          </div>
          <p className="text-xs sm:text-sm text-ink-muted">
            <span className="font-semibold text-base-content tabular-nums">
              500+
            </span>{" "}
            players already subscribed
          </p>
        </div>
      </div>
    </section>
  );
};

export default NewsletterSection;
