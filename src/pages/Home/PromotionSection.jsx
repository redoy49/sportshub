import { useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Copy, Check, ArrowRight, Tag, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import SectionTitle from "../../components/shared/SectionTitle";
import OrbitRingStats from "../../components/OrbitRingStats";
import useAxios from "../../hooks/useAxios";

const PromotionSection = () => {
  const axiosPublic = useAxios();
  const [copiedCode, setCopiedCode] = useState(null);

  const {
    data: coupons = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["public-coupons"],
    queryFn: async () => {
      const res = await axiosPublic.get("/coupons");
      if (Array.isArray(res.data)) return res.data;
      if (Array.isArray(res.data?.coupons)) return res.data.coupons;
      return [];
    },
  });

  const handleCopy = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast.success(`Copied ${code}`);
      setTimeout(
        () => setCopiedCode((prev) => (prev === code ? null : prev)),
        2000
      );
    } catch {
      toast.error("Could not copy code");
    }
  };

  const visibleCoupons = coupons.slice(0, 4);

  return (
    <section
      id="promotions"
      className="scroll-mt-16 py-14 lg:py-16 bg-[#f2f6ef]/70 border-y border-base-300/70"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <SectionTitle
                title="Exclusive club passes"
                subtitle="Grab a promo code below and apply it when completing your booking payment."
              />
              {!isLoading && !isError && visibleCoupons.length > 0 && (
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-accent text-accent-content text-xs font-semibold tabular-nums">
                  {visibleCoupons.length}{" "}
                  {visibleCoupons.length === 1 ? "active offer" : "active offers"}
                </span>
              )}
            </div>
          </div>

          <Link
            to="/courts"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline shrink-0"
          >
            Browse courts
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-72 rounded-2xl border border-base-300 bg-base-300/60 animate-pulse"
              />
            ))}
          </div>
        )}

        {/* Error */}
        {isError && (
          <div className="club-card p-6 text-center text-sm text-error">
            Could not load promotions right now. Please check back soon.
          </div>
        )}

        {/* Empty */}
        {!isLoading && !isError && visibleCoupons.length === 0 && (
          <div className="club-card p-10 text-center">
            <Tag className="w-7 h-7 text-ink-muted mx-auto mb-2" />
            <p className="text-sm text-ink-muted">
              No active promotions right now. Check back ahead of the next
              tournament season.
            </p>
          </div>
        )}

        {/* Perforated Digital Ticket Grid */}
        {!isLoading && !isError && visibleCoupons.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {visibleCoupons.map(({ _id, code, discount, description }, i) => {
              const isFeatured = i === 0 && visibleCoupons.length >= 2;
              const isCopied = copiedCode === code;
              const numericDiscount = Math.min(
                999,
                Math.max(0, Number(discount) || 0)
              );

              return (
                <article
                  key={_id || code}
                  className={`relative rounded-3xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 ${
                    isFeatured
                      ? "bg-[#0f172a] text-white border border-white/10 shadow-sm"
                      : "border border-base-300 text-base-content shadow-xs hover:border-primary/50"
                  }`}
                  style={
                    isFeatured
                      ? undefined
                      : {
                          backgroundImage:
                            "linear-gradient(180deg, #ffffff 0%, #f7faf4 100%)",
                        }
                  }
                >
                  {/* Subtle pine glow on featured dark pass */}
                  {isFeatured && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-56 h-56 rounded-full bg-[#4f8a4f]/30 blur-[70px]"
                    />
                  )}

                  {/* Top Ticket Body */}
                  <div className="relative z-10 p-6 pb-5 flex flex-col items-center text-center gap-3 flex-1">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                        isFeatured
                          ? "bg-white/10 text-accent"
                          : "bg-club-100 text-success"
                      }`}
                    >
                      {isFeatured ? (
                        <Sparkles className="w-3 h-3" />
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full bg-success" />
                      )}
                      {isFeatured ? "Featured pass" : "Club promo"}
                    </span>

                    <div className="flex justify-center my-1">
                      <OrbitRingStats
                        size="sm"
                        theme={isFeatured ? "night" : "paper"}
                        label={`${code} discount`}
                        rings={[
                          {
                            label: "Discount",
                            value: numericDiscount,
                            max: 100,
                            unit: "%",
                            orbit: "OFFER · SAVE",
                            showLabel: false,
                          },
                        ]}
                      />
                    </div>

                    <p
                      className={`text-xs sm:text-sm leading-relaxed line-clamp-2 min-h-[2.5rem] ${
                        isFeatured ? "text-gray-300" : "text-ink-muted"
                      }`}
                    >
                      {description || "Apply at checkout to save on your next booking."}
                    </p>
                  </div>

                  {/* Perforated Divider with Side Cutout Notches */}
                  <div className="relative flex items-center">
                    <span
                      aria-hidden="true"
                      className="w-5 h-5 rounded-full bg-[#f5f8f2] border border-base-300/80 -ml-2.5 shrink-0"
                    />
                    <div
                      className={`flex-1 border-t border-dashed ${
                        isFeatured ? "border-white/20" : "border-base-300"
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className="w-5 h-5 rounded-full bg-[#f5f8f2] border border-base-300/80 -mr-2.5 shrink-0"
                    />
                  </div>

                  {/* Bottom Ticket Stub */}
                  <div className="relative z-10 p-5 pt-4 space-y-3">
                    <button
                      type="button"
                      onClick={() => handleCopy(code)}
                      className={`w-full h-10 flex items-center justify-between gap-2 px-4 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${
                        isFeatured
                          ? "bg-white/10 hover:bg-white/15 text-white border border-white/15"
                          : "bg-base-200/80 hover:bg-club-100 text-base-content border border-base-300"
                      }`}
                    >
                      <span className="truncate tracking-wider font-mono">
                        {code}
                      </span>
                      {isCopied ? (
                        <Check className="w-4 h-4 shrink-0 text-accent" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 shrink-0 opacity-70" />
                      )}
                    </button>

                    <Link
                      to="/courts"
                      className={`w-full h-9 inline-flex items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition ${
                        isFeatured
                          ? "club-btn-primary"
                          : "border border-base-300 bg-white text-base-content hover:border-primary/60 hover:text-primary"
                      }`}
                    >
                      Use at booking
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default PromotionSection;
