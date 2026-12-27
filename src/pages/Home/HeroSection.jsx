import { useRef } from "react";
import { Link } from "react-router";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCards, Autoplay } from "swiper/modules";
import { ArrowRight, Clock, ShieldCheck, CalendarCheck } from "lucide-react";
import "swiper/css";
import "swiper/css/effect-cards";

import badminton from "../../assets/badminton.jpg";
import badminton2 from "../../assets/badminton2.jpg";
import basketball from "../../assets/basketball.webp";
import tennis from "../../assets/tennis.webp";
import tennis2 from "../../assets/tennis2.jpg";

const COURT_SLIDES = [
  { src: badminton, label: "Indoor Badminton", meta: "Wooden & synthetic courts" },
  { src: tennis, label: "Championship Tennis", meta: "Floodlit hard courts" },
  { src: basketball, label: "Basketball Arena", meta: "Full & half-court sessions" },
  { src: badminton2, label: "Practice Bays", meta: "Coaching & casual play" },
  { src: tennis2, label: "Evening Doubles", meta: "Open until 11:00 PM" },
];

const HIGHLIGHTS = [
  { icon: Clock, text: "Open daily, 6 AM – 11 PM" },
  { icon: CalendarCheck, text: "Live hourly slot booking" },
  { icon: ShieldCheck, text: "Secure Stripe checkout" },
];

const QUICK_SPORTS = ["Badminton", "Tennis", "Basketball", "Squash"];

const HeroSection = () => {
  const cardRef = useRef(null);
  const rafRef = useRef(null);

  const handleMouseMove = (e) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const card = cardRef.current;
    if (!card || rafRef.current) return;

    const { clientX, clientY } = e;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const rect = card.getBoundingClientRect();
      const rotateX = (((clientY - rect.top) / rect.height) - 0.5) * -10;
      const rotateY = (((clientX - rect.left) / rect.width) - 0.5) * 10;
      card.style.transform = `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (cardRef.current) {
      cardRef.current.style.transform =
        "perspective(1100px) rotateX(0deg) rotateY(0deg)";
    }
  };

  return (
    <section
      className="relative overflow-hidden border-b border-base-300/70 pt-24 pb-16 lg:pt-32 lg:pb-24"
      style={{
        backgroundImage:
          "linear-gradient(155deg, #fbfbf9 0%, #f3f7ee 58%, #e8f1dc 100%)",
      }}
    >
      {/* Subtle architectural court lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgb(20 28 22 / 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgb(20 28 22 / 0.04) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)",
        }}
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid lg:grid-cols-[1.15fr_0.85fr] items-center gap-12 lg:gap-16">
        {/* Copy */}
        <div className="space-y-6 text-left">
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-bold text-base-content leading-[1.06] tracking-[-0.03em] max-w-xl">
            Your club courts, booked in seconds.
          </h1>

          <p className="text-base sm:text-lg text-ink-muted leading-relaxed max-w-lg">
            Reserve badminton, tennis, and basketball sessions, track approvals,
            apply member coupons, and stay ahead of club announcements from one
            place.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/courts"
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold club-btn-primary"
            >
              Reserve a court
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/register"
              className="inline-flex items-center rounded-full px-6 py-3 text-sm font-semibold border border-base-300 bg-white text-base-content shadow-xs hover:border-primary/60 hover:text-primary transition"
            >
              Become a member
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-medium text-ink-muted mr-1">
              Quick jump:
            </span>
            {QUICK_SPORTS.map((sport) => (
              <Link
                key={sport}
                to={`/courts?type=${encodeURIComponent(sport)}`}
                className="px-3 py-1 rounded-full text-xs font-medium bg-white/85 border border-base-300 text-base-content/85 shadow-xs hover:border-primary/60 hover:text-primary hover:bg-club-100/70 transition"
              >
                {sport}
              </Link>
            ))}
          </div>

          <ul className="flex flex-wrap gap-x-6 gap-y-2.5 pt-4 border-t border-base-300/80 text-sm text-ink-muted">
            {HIGHLIGHTS.map((item) => (
              <li key={item.text} className="inline-flex items-center gap-2">
                <item.icon className="w-4 h-4 text-primary shrink-0" />
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Interactive Card Stack */}
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="w-full max-w-[340px] sm:max-w-[380px] mx-auto lg:ml-auto transition-transform duration-200 ease-out"
        >
          <Swiper
            effect="cards"
            grabCursor
            modules={[EffectCards, Autoplay]}
            autoplay={{
              delay: 3200,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            className="w-full"
          >
            {COURT_SLIDES.map((slide, i) => (
              <SwiperSlide
                key={slide.label}
                className="rounded-3xl overflow-hidden border border-base-300 bg-neutral shadow-md"
              >
                <div className="relative aspect-[4/5]">
                  <img
                    src={slide.src}
                    alt={slide.label}
                    loading={i === 0 ? "eager" : "lazy"}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 bg-white/90 backdrop-blur-md text-success border border-white/60 px-2.5 py-1 text-xs rounded-full font-medium shadow-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-success" />
                    Available today
                  </span>
                  <div
                    className="absolute inset-x-0 bottom-0 p-5 text-white"
                    style={{
                      backgroundImage:
                        "linear-gradient(to top, rgb(15 23 42 / 0.88) 0%, rgb(15 23 42 / 0.35) 60%, transparent 100%)",
                    }}
                  >
                    <p className="font-display text-lg font-semibold leading-tight">
                      {slide.label}
                    </p>
                    <p className="text-xs text-white/80 mt-0.5">{slide.meta}</p>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
