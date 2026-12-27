import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Search, CalendarDays, Clock, X, SlidersHorizontal, ChevronDown } from "lucide-react";
import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";
import useAxios from "../../hooks/useAxios";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import fallbackPhoto from "../../assets/about.avif";

const COURTS_PER_PAGE = 8;
const getTodayISO = () => new Date().toISOString().split("T")[0];

const CourtsPage = () => {
  const [selectedCourt, setSelectedCourt] = useState(null);
  const [slots, setSlots] = useState([]);
  const [bookingDate, setBookingDate] = useState(getTodayISO);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [sortBy, setSortBy] = useState("default");

  const modalRef = useRef(null);
  const { user } = useAuth();
  const navigate = useNavigate();
  const axiosPublic = useAxios();
  const axiosSecure = useAxiosSecure();

  const {
    data: courts = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["courts"],
    retry: 1,
    queryFn: async () => {
      const res = await axiosPublic.get("/courts");
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  // Reset modal state on close + Safari fallback for closedby="any"
  useEffect(() => {
    const dialog = modalRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      setSelectedCourt(null);
      setSlots([]);
    };

    dialog.addEventListener("close", handleClose);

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
  }, [selectedCourt]);

  const sportTypes = useMemo(() => {
    const unique = new Set(courts.map((c) => c.type).filter(Boolean));
    return ["All", ...Array.from(unique)];
  }, [courts]);

  const filteredCourts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = courts.filter((court) => {
      const matchesType = typeFilter === "All" || court.type === typeFilter;
      const haystack = `${court.name || ""} ${court.type || ""}`.toLowerCase();
      return matchesType && (!q || haystack.includes(q));
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    }
    return list;
  }, [courts, search, typeFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredCourts.length / COURTS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const currentCourts = filteredCourts.slice(
    (safePage - 1) * COURTS_PER_PAGE,
    safePage * COURTS_PER_PAGE
  );

  const handleBookNow = (court) => {
    if (!user) return navigate("/login");
    setSelectedCourt(court);
    setSlots([]);
    setBookingDate(getTodayISO());
    setTimeout(() => modalRef.current?.showModal(), 0);
  };

  const toggleSlot = (slot) => {
    setSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!slots.length) return toast.error("Select at least one slot");
    if (!selectedCourt) return;

    try {
      setIsSubmitting(true);
      await axiosSecure.post("/bookings", {
        userEmail: user?.email,
        courtId: selectedCourt._id,
        courtName: selectedCourt.type,
        price: Number(selectedCourt.price || 0) * slots.length,
        slots,
        date: bookingDate,
      });

      toast.success("Booking request sent");
      modalRef.current?.close();
    } catch {
      toast.error("Booking failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setTypeFilter("All");
    setSortBy("default");
    setCurrentPage(1);
  };

  const unitPrice = Number(selectedCourt?.price || 0);
  const totalPrice = unitPrice * slots.length;

  return (
    <section className="min-h-screen bg-base-100 pt-24 pb-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        {/* Header + Filter Bento Bar */}
        <div
          className="rounded-2xl border border-base-300 shadow-xs p-6 sm:p-8 space-y-6"
          style={{
            backgroundImage:
              "linear-gradient(145deg, #ffffff 0%, #f3f7ee 100%)",
          }}
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-base-content">
                Find and reserve a court
              </h1>
              <p className="text-sm sm:text-base text-ink-muted mt-1.5 max-w-xl">
                Filter by sport, compare hourly rates, and send a booking
                request for any available session slot.
              </p>
            </div>
            <p className="text-sm font-medium text-ink-muted tabular-nums shrink-0">
              {filteredCourts.length}{" "}
              {filteredCourts.length === 1 ? "court" : "courts"} available
            </p>
          </div>

          <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between pt-4 border-t border-base-300/80">
            {/* Search */}
            <label className="relative flex-1 max-w-md">
              <span className="sr-only">Search courts</span>
              <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                placeholder="Search by court name or sport..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-base-300 bg-white text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </label>

            {/* Sort */}
            <div className="relative flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-ink-muted shrink-0" />
              <div className="relative">
                <select
                  aria-label="Sort courts"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="appearance-none h-11 pl-3.5 pr-9 rounded-xl border border-base-300 bg-white text-sm text-base-content min-w-[180px] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
                >
                  <option value="default">Sort: Featured</option>
                  <option value="price-asc">Price: Low to high</option>
                  <option value="price-desc">Price: High to low</option>
                </select>
                <ChevronDown className="w-4 h-4 text-ink-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Sport Filter Chips */}
          {sportTypes.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {sportTypes.map((type) => {
                const active = typeFilter === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      setTypeFilter(type);
                      setCurrentPage(1);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition cursor-pointer ${
                      active
                        ? "bg-primary text-white border-primary shadow-xs"
                        : "bg-white text-base-content/80 border-base-300 hover:border-primary/50"
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Loading Skeleton */}
        {isLoading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="h-80 rounded-2xl border border-base-300 bg-base-200/80 animate-pulse"
              />
            ))}
          </div>
        )}

        {/* Error */}
        {isError && (
          <div className="club-card p-10 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-base-content">
              Could not load courts
            </p>
            <p className="text-sm text-ink-muted">
              Check your connection or try again in a moment.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-5 py-2 rounded-xl club-btn-primary text-sm font-semibold cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty */}
        {!isLoading && !isError && filteredCourts.length === 0 && (
          <div className="club-card p-12 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-base-content">
              No courts match your filters
            </p>
            <p className="text-sm text-ink-muted">
              Try a different sport keyword or clear your active filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="px-4 py-2 rounded-xl text-sm font-semibold border border-base-300 bg-white hover:border-primary/60 cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}

        {/* Court Grid */}
        {!isLoading && !isError && currentCourts.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {currentCourts.map((court) => {
              const slotCount = court.availableSlots?.length || 0;
              return (
                <article
                  key={court._id}
                  className="club-card club-card-interactive overflow-hidden flex flex-col group"
                >
                  <div className="relative aspect-[4/3] bg-base-200 overflow-hidden">
                    <img
                      src={court.image || fallbackPhoto}
                      alt={court.name || court.type}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = fallbackPhoto;
                      }}
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition duration-300"
                    />
                    <span className="absolute top-3 left-3 bg-base-100/95 backdrop-blur-xs text-base-content border border-base-300/80 px-2.5 py-1 text-xs rounded-lg font-medium shadow-xs">
                      {court.type}
                    </span>
                    <span className="absolute bottom-3 right-3 bg-neutral/90 text-accent px-2.5 py-1 rounded-lg text-xs font-semibold tabular-nums">
                      ৳{Number(court.price || 0).toLocaleString()}/hr
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="font-display text-lg font-semibold text-base-content truncate">
                        {court.name || court.type}
                      </h2>
                      <p className="text-xs text-ink-muted mt-1 inline-flex items-center gap-1.5 tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-primary shrink-0" />
                        {slotCount > 0
                          ? `${slotCount} ${slotCount === 1 ? "slot" : "slots"} available`
                          : "Check schedule inside"}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleBookNow(court)}
                      className="w-full py-2.5 rounded-xl club-btn-primary text-sm font-semibold cursor-pointer"
                    >
                      Book now
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!isLoading && filteredCourts.length > COURTS_PER_PAGE && (
          <nav
            aria-label="Court pagination"
            className="flex justify-center items-center gap-2 pt-4 flex-wrap"
          >
            {[...Array(totalPages)].map((_, i) => {
              const page = i + 1;
              return (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  aria-current={safePage === page ? "page" : undefined}
                  className={`w-10 h-10 rounded-xl text-sm font-semibold tabular-nums transition cursor-pointer ${
                    safePage === page
                      ? "club-btn-primary"
                      : "bg-white border border-base-300 text-base-content hover:border-primary/60"
                  }`}
                >
                  {page}
                </button>
              );
            })}
          </nav>
        )}
      </div>

      {/* Booking Modal */}
      {selectedCourt && (
        <dialog
          ref={modalRef}
          closedby="any"
          aria-labelledby="booking-modal-title"
          className="modal"
        >
          <div className="modal-box max-w-md rounded-2xl bg-base-100 border border-base-300 p-6">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <h1
                  id="booking-modal-title"
                  className="font-display text-xl font-bold text-base-content"
                >
                  Book {selectedCourt.name || selectedCourt.type}
                </h1>
                <p className="text-xs text-ink-muted mt-0.5 tabular-nums">
                  {selectedCourt.type} · ৳{unitPrice.toLocaleString()} per slot
                </p>
              </div>
              <button
                type="button"
                aria-label="Close booking dialog"
                onClick={() => modalRef.current?.close()}
                className="w-8 h-8 rounded-lg border border-base-300 bg-white flex items-center justify-center text-ink-muted hover:text-base-content cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-ink-muted inline-flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5 text-primary" />
                  Select date
                </span>
                <input
                  type="date"
                  name="date"
                  required
                  min={getTodayISO()}
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-base-300 bg-white text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </label>

              <div className="space-y-2">
                <span className="text-xs font-semibold text-ink-muted block">
                  Session slots ({slots.length} selected)
                </span>
                {selectedCourt.availableSlots?.length ? (
                  <div className="grid grid-cols-2 gap-2">
                    {selectedCourt.availableSlots.map((slot) => {
                      const active = slots.includes(slot);
                      return (
                        <button
                          type="button"
                          key={slot}
                          aria-pressed={active}
                          onClick={() => toggleSlot(slot)}
                          className={`py-2.5 px-2 rounded-xl text-xs sm:text-sm font-medium border transition cursor-pointer ${
                            active
                              ? "bg-accent text-accent-content border-primary font-semibold"
                              : "bg-white border-base-300 text-base-content hover:border-primary/50"
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-ink-muted border border-dashed border-base-300 rounded-xl p-4 text-center">
                    No slots configured for this court yet.
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-base-300">
                <span className="text-sm text-ink-muted">Estimated total</span>
                <span className="font-display text-2xl font-bold text-primary tabular-nums">
                  ৳{totalPrice.toLocaleString()}
                </span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || slots.length === 0}
                className="w-full h-11 rounded-xl club-btn-primary text-sm font-semibold cursor-pointer"
              >
                {isSubmitting ? "Sending request..." : "Send booking request"}
              </button>
            </form>
          </div>
        </dialog>
      )}
    </section>
  );
};

export default CourtsPage;
