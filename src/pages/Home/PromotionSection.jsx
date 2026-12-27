import { useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Copy, Check, ArrowRight, Tag } from "lucide-react";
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
      setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 2000);
    } catch {
      toast.error("Could not copy code");
    }
  };

  return (
    <section className="py-20 lg:py-24 bg-base-200/55 border-y border-base-300/70">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <SectionTitle
            title="Current club promotions"
            subtitle="Copy an active coupon code and apply it when completing your booking payment."
          />
          <Link
            to="/courts"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline shrink-0"
          >
            Browse courts
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-48 rounded-2xl border border-base-300 bg-base-300/60 animate-pulse"
              />
            ))}
          </div>
        )}

        {isError && (
          <div className="club-card p-6 text-center text-sm text-error">
            Could not load promotions right now. Please check back soon.
          </div>
        )}

        {!isLoading && !isError && coupons.length === 0 && (
          <div className="club-card p-10 text-center">
            <Tag className="w-7 h-7 text-ink-muted mx-auto mb-2" />
            <p className="text-sm text-ink-muted">
              No active promotions right now. Check back ahead of the next
              tournament season.
            </p>
          </div>
        )}

        {!isLoading && !isError && coupons.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
            {coupons.slice(0, 4).map(({ _id, code, discount, description }, i) => {
              const isFeatured = i === 0 && coupons.length >= 2;
              const isCopied = copiedCode === code;

              return (
                <article
                  key={_id || code}
                  className={`p-6 flex flex-col justify-between gap-5 ${
                    isFeatured
                      ? "club-card-dark sm:col-span-2 lg:col-span-1"
                      : "club-card club-card-interactive"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                          isFeatured
                            ? "bg-white/10 text-accent"
                            : "bg-club-100 text-success"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isFeatured ? "bg-accent" : "bg-success"
                          }`}
                        />
                        {isFeatured ? "Featured offer" : "Active promo"}
                      </span>
                    </div>
                    <div className="my-1">
                      <OrbitRingStats
                        size="sm"
                        theme={isFeatured ? "night" : "paper"}
                        label={`${code} discount`}
                        rings={[
                          {
                            label: "Discount",
                            value: Math.min(999, Math.max(0, Number(discount) || 0)),
                            max: 100,
                            unit: "%",
                            orbit: "OFFER · SAVE",
                            showLabel: false,
                          },
                        ]}
                      />
                    </div>
                    {description && (
                      <p
                        className={`text-sm mt-2 leading-relaxed ${
                          isFeatured
                            ? "text-neutral-content/80"
                            : "text-ink-muted"
                        }`}
                      >
                        {description}
                      </p>
                    )}
                  </div>

                  <div
                    className={`space-y-2.5 pt-4 border-t border-dashed ${
                      isFeatured ? "border-white/20" : "border-base-300"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleCopy(code)}
                      className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                        isFeatured
                          ? "bg-white/10 hover:bg-white/15 text-white border border-white/15"
                          : "bg-base-200/80 hover:bg-club-100 text-base-content border border-base-300"
                      }`}
                    >
                      <span className="truncate tracking-wide">{code}</span>
                      {isCopied ? (
                        <Check className="w-4 h-4 shrink-0 text-accent" />
                      ) : (
                        <Copy className="w-4 h-4 shrink-0 opacity-70" />
                      )}
                    </button>

                    <Link
                      to="/courts"
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        isFeatured
                          ? "text-accent hover:underline"
                          : "text-primary hover:underline"
                      }`}
                    >
                      Book a court with code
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
