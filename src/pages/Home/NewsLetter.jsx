import { useState } from "react";
import { Mail, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";

const NewsletterSection = () => {
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success("Subscribed! Watch your inbox for club updates.");
    setEmail("");
  };

  return (
    <section className="py-16 lg:py-20 bg-base-100">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="club-card-dark p-8 sm:p-12 lg:p-14 grid lg:grid-cols-[1.2fr_1fr] items-center gap-8">
          <div className="space-y-3">
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight">
              Get tournament dates and court promos first.
            </h2>
            <p className="text-sm sm:text-base text-neutral-content/75 max-w-lg leading-relaxed">
              Occasional emails with upcoming leagues, maintenance windows, and
              seasonal discount codes. Unsubscribe anytime.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row gap-3 w-full"
          >
            <label className="relative flex-1 min-w-0">
              <span className="sr-only">Email address</span>
              <Mail className="w-4 h-4 text-neutral-content/50 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full h-12 pl-11 pr-4 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-neutral-content/50 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 transition"
              />
            </label>

            <button
              type="submit"
              className="h-12 inline-flex items-center justify-center gap-2 px-6 rounded-xl bg-accent text-accent-content text-sm font-semibold hover:brightness-95 transition shrink-0 cursor-pointer"
            >
              Subscribe
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default NewsletterSection;
