import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  CalendarDays,
  ArrowRight,
  X,
  SlidersHorizontal,
} from "lucide-react";
import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";
import useAxios from "../../hooks/useAxios";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import PageHeader from "../../components/shared/PageHeader";
import BookingCalendar from "../../components/shared/BookingCalendar";
import badmintonPhoto from "../../assets/badminton.jpg";
import tennisPhoto from "../../assets/tennis2.jpg";
import basketballPhoto from "../../assets/basketball.webp";
import squashPhoto from "../../assets/squash.webp";

const COURTS_PER_PAGE = 8;
const getTodayISO = () => new Date().toISOString().split("T")[0];

const getCourtFallback = (type = "") => {
  const key = type.toLowerCase();
  if (key.includes("badminton")) return badmintonPhoto;
  if (key.includes("tennis")) return tennisPhoto;
  if (key.includes("basket")) return basketballPhoto;
  return squashPhoto;
};

const CourtsPage = () => {
  const [selectedCourt, setSelectedCourt] = useState(null);
  const [slots, setSlots] = useState([]);
  const [bookingDate, setBookingDate] = useState(getTodayISO);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const typeFilter = searchParams.get("type") || "All";
  const sortBy = searchParams.get("sort") || "default";
  const currentPage = Math.max(1, Number(searchParams.get("page")) || 1);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      const isDefault =
        !value ||
        (key === "type" && value === "All") ||
        (key === "sort" && value === "default") ||
        (key === "page" && Number(value) <= 1);
      if (isDefault) next.delete(key);
      else next.set(key, String(value));
    }
    setSearchParams(next, { replace: true });
  };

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
    const counts = new Map();
    for (const court of courts) {
      if (!court.type) continue;
      counts.set(court.type, (counts.get(court.type) || 0) + 1);
    }
    return [
      { label: "All", count: courts.length },
      ...Array.from(counts.entries()).map(([label, count]) => ({
        label,
        count,
      })),
    ];
  }, [courts]);

  const filteredCourts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = courts.filter((court) => {
      const matchesType = typeFilter === "All" || court.type === typeFilter;
      const haystack = `${court.name || ""} ${court.type || ""}`.toLowerCase();
      return matchesType && (!q || haystack.includes(q));
    });

    if (sortBy === "price-asc") {
      return [...list].sort(
        (a, b) => Number(a.price || 0) - Number(b.price || 0)
      );
    }
    if (sortBy === "price-desc") {
      return [...list].sort(
        (a, b) => Number(b.price || 0) - Number(a.price || 0)
      );
    }
    return list;
  }, [courts, search, typeFilter, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCourts.length / COURTS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const currentCourts = filteredCourts.slice(
    (safePage - 1) * COURTS_PER_PAGE,
    safePage * COURTS_PER_PAGE
  );

  const openBooking = (court, preselectedSlot = null) => {
    if (!user) return navigate("/login");
    setSelectedCourt(court);
    setSlots(preselectedSlot ? [preselectedSlot] : []);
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
    setSearchParams({}, { replace: true });
  };

  const unitPrice = Number(selectedCourt?.price || 0);
  const totalPrice = unitPrice * slots.length;

  return (
    <section className="min-h-screen bg-base-100 pb-20">
      <PageHeader
        badge="Courts"
        title="Find and reserve"
        accentTitle="your next court"
        subtitle="Browse curated indoor and outdoor courts with live hourly availability."
        meta={
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-accent text-accent-content text-xs font-semibold tabular-nums">
            {filteredCourts.length}{" "}
            {filteredCourts.length === 1 ? "court" : "courts"} available
          </span>
        }
      />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-10 space-y-8">
        {/* Organized Filter Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-base-300/80">
          {/* Left: Sport Category Pills */}
          {sportTypes.length > 1 ? (
            <div className="flex flex-wrap items-center gap-1.5 bg-base-200/70 border border-base-300/70 p-1.5 rounded-2xl lg:rounded-full w-fit max-w-full">
              {sportTypes.map(({ label, count }) => {
                const active = typeFilter === label;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => updateParams({ type: label, page: 1 })}
                    className={`h-8 px-3.5 rounded-full text-xs sm:text-sm font-medium transition cursor-pointer inline-flex items-center gap-1.5 ${
                      active
                        ? "bg-primary text-white shadow-xs"
                        : "text-base-content/75 hover:text-base-content hover:bg-white/70"
                    }`}
                  >
                    <span>{label}</span>
                    <span
                      className={`text-[11px] tabular-nums ${
                        active ? "text-white/85" : "text-ink-muted"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <span className="text-sm font-medium text-ink-muted tabular-nums">
              Showing {filteredCourts.length}{" "}
              {filteredCourts.length === 1 ? "court" : "courts"}
            </span>
          )}

          {/* Right: Search + Sort Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full lg:w-auto shrink-0">
            <label className="relative w-full sm:w-64">
              <span className="sr-only">Search courts</span>
              <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                placeholder="Search courts..."
                value={search}
                onChange={(e) =>
                  updateParams({ search: e.target.value, page: 1 })
                }
                className="w-full h-10 pl-10 pr-4 rounded-full border border-base-300 bg-white text-sm shadow-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </label>

            <label className="relative w-full sm:w-auto shrink-0">
              <span className="sr-only">Sort courts</span>
              <SlidersHorizontal className="w-3.5 h-3.5 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                aria-label="Sort courts"
                value={sortBy}
                onChange={(e) =>
                  updateParams({ sort: e.target.value, page: 1 })
                }
                className="w-full sm:w-auto h-10 pl-9 pr-4 rounded-full border border-base-300 bg-white text-sm text-base-content shadow-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
              >
                <option value="default">Sort: Featured</option>
                <option value="price-asc">Price: Low to high</option>
                <option value="price-desc">Price: High to low</option>
              </select>
            </label>
          </div>
        </div>

        {/* Loading Skeleton */}
        {isLoading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="h-[370px] rounded-2xl border border-base-300 bg-base-200/80 animate-pulse"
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
              className="px-5 py-2 rounded-full text-sm font-semibold border border-base-300 bg-white hover:border-primary/60 cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}

        {/* Editorial Court Cards Grid */}
        {!isLoading && !isError && currentCourts.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {currentCourts.map((court) => {
              const availableSlots = Array.isArray(court.availableSlots)
                ? court.availableSlots
                : [];
              const previewSlots = availableSlots.slice(0, 2);
              const extraSlots = availableSlots.length - previewSlots.length;
              const hasSlots = availableSlots.length > 0;

              return (
                <article
                  key={court._id}
                  className="rounded-2xl border border-base-300 shadow-xs overflow-hidden flex flex-col group transition-all duration-200 hover:border-primary/50 hover:shadow-md"
                  style={{
                    backgroundImage:
                      "linear-gradient(180deg, #ffffff 0%, #f8faf5 100%)",
                  }}
                >
                  {/* Edge-to-Edge Photo */}
                  <div className="relative aspect-[4/3] bg-base-200 overflow-hidden">
                    <img
                      src={court.image || getCourtFallback(court.type)}
                      alt={court.name || court.type}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = getCourtFallback(court.type);
                      }}
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition duration-300"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-14"
                      style={{
                        backgroundImage:
                          "linear-gradient(to top, rgb(16 25 19 / 0.25), transparent)",
                      }}
                    />

                    {/* Frosted Sport Badge */}
                    <span className="absolute top-3 left-3 bg-white/85 backdrop-blur-md text-base-content border border-white/60 px-2.5 py-1 text-xs rounded-full font-medium shadow-xs">
                      {court.type}
                    </span>

                    {/* Honest Availability Pill */}
                    <span
                      className={`absolute top-3 right-3 inline-flex items-center gap-1.5 backdrop-blur-md px-2.5 py-1 text-xs rounded-full font-medium shadow-xs border ${
                        hasSlots
                          ? "bg-white/90 text-success border-white/60"
                          : "bg-white/85 text-ink-muted border-white/60"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          hasSlots ? "bg-success" : "bg-ink-muted/60"
                        }`}
                      />
                      {hasSlots ? "Available today" : "Check schedule"}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 flex-1 flex flex-col gap-3">
                    <div className="min-w-0">
                      <h2 className="font-display text-lg font-bold text-base-content truncate leading-snug">
                        {court.name || court.type}
                      </h2>
                      <p className="text-xs text-ink-muted mt-0.5 truncate">
                        {court.type} court · Hourly booking
                      </p>
                    </div>

                    {/* Direct Slot Preview Pills */}
                    {hasSlots ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {previewSlots.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => openBooking(court, slot)}
                            title={`Reserve ${slot}`}
                            className="px-2 py-1 rounded-lg text-[11px] font-medium bg-white border border-base-300 text-base-content/85 hover:border-primary hover:bg-club-50 hover:text-primary transition cursor-pointer tabular-nums"
                          >
                            {slot}
                          </button>
                        ))}
                        {extraSlots > 0 && (
                          <button
                            type="button"
                            onClick={() => openBooking(court)}
                            className="px-2 py-1 rounded-lg text-[11px] font-medium bg-base-200/80 text-ink-muted hover:text-primary transition cursor-pointer tabular-nums"
                          >
                            +{extraSlots} more
                          </button>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-ink-muted/80 italic">
                        Open to view available dates
                      </p>
                    )}

                    {/* Aligned Footer Row */}
                    <div className="mt-auto pt-3 border-t border-base-200 flex items-center justify-between gap-2">
                      <p className="font-display text-lg font-bold text-base-content tabular-nums leading-none">
                        ৳{Number(court.price || 0).toLocaleString()}
                        <span className="font-sans text-xs font-medium text-ink-muted">
                          {" "}
                          / hr
                        </span>
                      </p>

                      <button
                        type="button"
                        onClick={() => openBooking(court)}
                        className="inline-flex items-center gap-1 px-4 py-2 rounded-full club-btn-primary text-xs font-semibold cursor-pointer shrink-0"
                      >
                        Book
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
                  onClick={() => updateParams({ page })}
                  aria-current={safePage === page ? "page" : undefined}
                  className={`w-10 h-10 rounded-full text-sm font-semibold tabular-nums transition cursor-pointer ${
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

      {/* Booking Modal — Two-Panel Calendar + Time Slots */}
      {selectedCourt && (
        <dialog
          ref={modalRef}
          closedby="any"
          aria-labelledby="booking-modal-title"
          className="modal"
        >
          <div className="modal-box max-w-3xl rounded-3xl bg-base-100 border border-base-300 p-5 sm:p-7">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={selectedCourt.image || getCourtFallback(selectedCourt.type)}
                  alt={selectedCourt.name || selectedCourt.type}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = getCourtFallback(selectedCourt.type);
                  }}
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover border border-base-300 shrink-0"
                />
                <div className="min-w-0">
                  <h2
                    id="booking-modal-title"
                    className="font-display text-lg sm:text-xl font-bold text-base-content truncate"
                  >
                    {selectedCourt.name || selectedCourt.type}
                  </h2>
                  <p className="text-xs text-ink-muted mt-0.5 tabular-nums">
                    {selectedCourt.type} · ৳{unitPrice.toLocaleString()} / slot
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close booking dialog"
                onClick={() => modalRef.current?.close()}
                className="w-9 h-9 rounded-full border border-base-300 bg-white flex items-center justify-center text-ink-muted hover:text-base-content hover:border-primary/40 transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid md:grid-cols-[1.08fr_1fr] gap-4 items-stretch">
                {/* Left: Interactive Calendar */}
                <BookingCalendar
                  value={bookingDate}
                  onChange={setBookingDate}
                />

                {/* Right: Pick a Time */}
                <div className="rounded-2xl border border-base-300 bg-white p-4 shadow-xs flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-base-content">
                      Pick a time
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-ink-muted tabular-nums">
                        {slots.length} selected
                      </span>
                      {slots.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setSlots([])}
                          className="text-xs font-medium text-error hover:underline cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  {selectedCourt.availableSlots?.length ? (
                    <div className="grid grid-cols-2 gap-2 content-start flex-1 max-h-[260px] overflow-y-auto pr-0.5">
                      {selectedCourt.availableSlots.map((slot) => {
                        const active = slots.includes(slot);
                        return (
                          <button
                            type="button"
                            key={slot}
                            aria-pressed={active}
                            onClick={() => toggleSlot(slot)}
                            className={`h-10 px-2 rounded-full text-xs sm:text-sm font-medium border transition cursor-pointer tabular-nums ${
                              active
                                ? "bg-primary text-white border-primary font-semibold shadow-xs"
                                : "bg-white border-base-300 text-base-content hover:border-primary/50 hover:bg-club-100/50"
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-ink-muted border border-dashed border-base-300 rounded-xl p-6 text-center my-auto">
                      No slots configured for this court yet.
                    </p>
                  )}

                  <p className="text-[11px] text-ink-muted mt-3 pt-2.5 border-t border-base-200">
                    Request now — pay only after admin approval.
                  </p>
                </div>
              </div>

              {/* Summary Footer Bar */}
              <div className="pt-4 border-t border-base-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs sm:text-sm text-ink-muted">
                    Booking for{" "}
                    <span className="font-semibold text-base-content">
                      {new Date(`${bookingDate}T00:00:00`).toLocaleDateString(
                        "en-US",
                        { weekday: "short", month: "short", day: "numeric" }
                      )}
                    </span>
                    {slots.length > 0 && (
                      <>
                        {" · "}
                        <span className="font-semibold text-base-content tabular-nums">
                          {slots.length === 1
                            ? slots[0]
                            : `${slots.length} slots`}
                        </span>
                      </>
                    )}
                  </p>
                  <p className="font-display text-lg font-bold text-primary tabular-nums">
                    ৳{totalPrice.toLocaleString()}
                    <span className="text-xs font-normal text-ink-muted ml-1.5">
                      (৳{unitPrice.toLocaleString()} × {slots.length})
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setBookingDate(getTodayISO());
                      setSlots([]);
                    }}
                    className="h-10 px-3 rounded-full text-sm font-medium text-ink-muted hover:text-base-content hover:bg-base-200 transition cursor-pointer"
                  >
                    Reset
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || slots.length === 0}
                    className="h-10 px-6 rounded-full club-btn-primary text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? "Sending..." : "Confirm"}
                    {!isSubmitting && <ArrowRight className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </dialog>
      )}
    </section>
  );
};

export default CourtsPage;
