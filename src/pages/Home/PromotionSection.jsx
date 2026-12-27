import { useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Copy, Check, ArrowRight, Tag } from "lucide-react";
import toast from "react-hot-toast";
import SectionTitle from "../../components/shared/SectionTitle";
import useAxios from "../../hooks/useAxios";
import { formatCurrency } from "../../utils/formatters";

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

  // Show highest discount first so the best deal leads cleanly
  const visibleCoupons = [...coupons]
    .sort((a, b) => Number(b.discount || 0) - Number(a.discount || 0))
    .slice(0, 4);

  return (
    <section
      id="promotions"
      className="scroll-mt-16 py-14 lg:py-16 bg-base-100"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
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
                className="h-64 rounded-2xl border border-base-300 bg-base-200/70 animate-pulse"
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

        {/* Option 1: Clean Editorial Promo Cards */}
        {!isLoading && !isError && visibleCoupons.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5 items-stretch">
            {visibleCoupons.map(
              ({ _id, code, discount, description, minSpend }, i) => {
                const isFeatured = i === 0 && visibleCoupons.length >= 2;
                const isCopied = copiedCode === code;
                const numericDiscount = Math.max(0, Number(discount) || 0);

                return (
                  <article
                    key={_id || code}
                    className={`rounded-3xl border p-6 flex flex-col justify-between gap-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 ${
                      isFeatured
                        ? "border-[#9ec590]"
                        : "border-base-300 hover:border-primary/50"
                    }`}
                    style={{
                      backgroundImage: isFeatured
                        ? "linear-gradient(160deg, #eaf5dd 0%, #ffffff 100%)"
                        : "linear-gradient(170deg, #ffffff 0%, #f4f9ef 100%)",
                    }}
                  >
                    <div>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-accent text-accent-content text-[11px] font-semibold">
                        {isFeatured ? "Best deal" : "Club promo"}
                      </span>

                      <p className="mt-4 font-display text-4xl sm:text-[2.6rem] font-extrabold text-base-content leading-none tracking-[-0.03em] tabular-nums">
                        {numericDiscount}%
                        <span className="text-sm font-bold text-primary ml-1.5 tracking-normal">
                          OFF
                        </span>
                      </p>

                      <p className="mt-3 text-sm text-ink-muted leading-relaxed line-clamp-2 min-h-[2.5rem]">
                        {description ||
                          "Apply at checkout to save on your next booking."}
                      </p>

                      {Number(minSpend) > 0 && (
                        <p className="mt-2 text-xs text-ink-muted/80 tabular-nums">
                          Min spend {formatCurrency(minSpend)}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      <button
                        type="button"
                        onClick={() => handleCopy(code)}
                        className="w-full h-10 flex items-center justify-between gap-2 px-4 rounded-full bg-[#f2f6ee] hover:bg-club-100 border border-dashed border-[#b9ccb0] text-xs sm:text-sm font-semibold text-base-content transition cursor-pointer"
                      >
                        <span className="truncate font-mono tracking-wider">
                          {code}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-primary shrink-0">
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy
                            </>
                          )}
                        </span>
                      </button>

                      <Link
                        to="/courts"
                        className={`w-full h-10 inline-flex items-center justify-center gap-1.5 rounded-full text-xs sm:text-sm font-semibold transition ${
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
              }
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default PromotionSection;
