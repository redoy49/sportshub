import { useState } from "react";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ExternalLink,
  Copy,
  Check,
} from "lucide-react";
import toast from "react-hot-toast";
import SectionTitle from "../../components/shared/SectionTitle";
import WorldMap from "../../components/WorldMap";

const ADDRESS = "Narsingdi Sports City, Dhaka, Bangladesh";
const PHONE = "+880 1234 567 890";

const AMENITIES = ["Free parking", "Floodlit courts", "Locker rooms"];

const NARSINGDI_AREAS = [
  { name: "Narsingdi Sadar", note: "Main arena" },
  { name: "Palash", note: "Nearby" },
  { name: "Shibpur", note: "Nearby" },
  { name: "Raipura", note: "Nearby" },
  { name: "Belabo", note: "Serving area" },
  { name: "Monohardi", note: "Serving area" },
];

const NARSINGDI_HUB = [
  {
    start: { lat: 23.9322, lng: 90.7151, label: "Narsingdi" },
    end: { lat: 23.9322, lng: 90.7151 },
  },
];

const isClubOpenNow = () => {
  const hour = new Date().getHours();
  return hour >= 6 && hour < 23;
};

const LocationSection = () => {
  const [copied, setCopied] = useState(false);
  const [activeArea, setActiveArea] = useState(NARSINGDI_AREAS[0].name);
  const openNow = isClubOpenNow();

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(ADDRESS);
      setCopied(true);
      toast.success("Address copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy address");
    }
  };

  return (
    <section className="py-20 lg:py-24 bg-base-100">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        <SectionTitle
          title="Visit our club"
          subtitle="Easy parking, shaded courtside seating, and convenient evening access."
        />

        <div className="grid lg:grid-cols-[1.55fr_1fr] gap-5 items-stretch">
          {/* Dotted World Map + Narsingdi Area Selector */}
          <div className="club-card relative overflow-hidden p-3 sm:p-4 min-h-[340px] lg:min-h-[420px] flex flex-col justify-between">
            <div className="flex-1 relative min-h-[260px]">
              <WorldMap dots={NARSINGDI_HUB} lineColor="#4f8a4f" loop={false} />
            </div>

            {/* Narsingdi Service Areas Bar */}
            <div className="relative z-10 mt-3 bg-white/90 backdrop-blur-md border border-base-300 rounded-2xl p-3 shadow-xs space-y-2">
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-base-content">
                  <span className="w-2 h-2 rounded-full bg-success" />
                  SportsHub · Narsingdi District
                </span>
                <span className="text-[11px] text-ink-muted">
                  Serving {activeArea}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {NARSINGDI_AREAS.map((area) => {
                  const active = activeArea === area.name;
                  return (
                    <button
                      key={area.name}
                      type="button"
                      onClick={() => setActiveArea(area.name)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium border transition cursor-pointer ${
                        active
                          ? "bg-primary text-white border-primary shadow-xs"
                          : "bg-base-100 text-base-content/80 border-base-300 hover:border-primary/50"
                      }`}
                    >
                      {area.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Info Bento Card */}
          <div className="club-card p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-2xl font-bold text-base-content">
                    Narsingdi Sports Club
                  </h3>
                  <p className="text-xs text-ink-muted mt-1">
                    {openNow ? "Closes 11:00 PM" : "Opens 6:00 AM"}
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full font-semibold shrink-0 border ${
                    openNow
                      ? "bg-club-100 text-success border-club-200"
                      : "bg-base-200 text-ink-muted border-base-300"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      openNow ? "bg-success" : "bg-ink-muted/60"
                    }`}
                  />
                  {openNow ? "Open now" : "Closed"}
                </span>
              </div>

              {/* Amenity Pills */}
              <div className="flex flex-wrap gap-1.5 mt-4">
                {AMENITIES.map((item) => (
                  <span
                    key={item}
                    className="px-2.5 py-1 rounded-full text-xs font-medium bg-base-200/80 text-base-content/80 border border-base-300/70"
                  >
                    {item}
                  </span>
                ))}
              </div>

              <dl className="mt-6 pt-5 border-t border-base-300/80 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-club-100 border border-club-200 flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <dt className="text-xs font-medium text-ink-muted">
                        Address
                      </dt>
                      <dd className="text-sm font-medium text-base-content break-words">
                        {ADDRESS}
                      </dd>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    aria-label="Copy address"
                    className="p-2 rounded-lg border border-base-300 bg-white text-ink-muted hover:text-primary hover:border-primary/50 transition cursor-pointer shrink-0"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-success" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-club-100 border border-club-200 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <dt className="text-xs font-medium text-ink-muted">
                      Opening hours
                    </dt>
                    <dd className="text-sm font-medium text-base-content tabular-nums">
                      Daily · 6:00 AM – 11:00 PM
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-club-100 border border-club-200 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <dt className="text-xs font-medium text-ink-muted">Phone</dt>
                    <dd className="text-sm font-medium text-base-content tabular-nums">
                      {PHONE}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-club-100 border border-club-200 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <dt className="text-xs font-medium text-ink-muted">Email</dt>
                    <dd className="text-sm font-medium text-base-content break-all">
                      info@sportshub.com
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <a
                href="https://maps.google.com/?q=23.9322,90.7151"
                target="_blank"
                rel="noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-full club-btn-primary text-sm font-semibold"
              >
                Get directions
                <ExternalLink className="w-4 h-4" />
              </a>
              <a
                href={`tel:${PHONE.replace(/\s+/g, "")}`}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-full border border-base-300 bg-white text-sm font-semibold text-base-content hover:border-primary/50 hover:text-primary transition"
              >
                Call desk
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LocationSection;
