import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { MapPin, Phone, Mail, Clock, ExternalLink } from "lucide-react";
import "leaflet/dist/leaflet.css";
import SectionTitle from "../../components/shared/SectionTitle";

const POSITION = [23.9322, 90.7151];

const DETAILS = [
  { icon: MapPin, label: "Address", value: "Narsingdi Sports City, Dhaka, Bangladesh" },
  { icon: Clock, label: "Opening hours", value: "Daily · 6:00 AM – 11:00 PM" },
  { icon: Phone, label: "Phone", value: "+880 1234 567 890" },
  { icon: Mail, label: "Email", value: "info@sportshub.com" },
];

const LocationSection = () => {
  return (
    <section className="py-20 lg:py-24 bg-base-100">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        <SectionTitle
          title="Visit our club"
          subtitle="Easy parking, shaded courtside seating, and convenient evening access."
        />

        <div className="grid lg:grid-cols-[1.55fr_1fr] gap-5 items-stretch">
          {/* Map (isolated stacking context so Leaflet panes stay under sticky Navbar) */}
          <div className="relative z-0 isolate rounded-2xl overflow-hidden border border-base-300 shadow-xs min-h-[340px] lg:min-h-[420px] bg-base-200">
            <MapContainer
              center={POSITION}
              zoom={13}
              scrollWheelZoom={false}
              className="h-full w-full min-h-[340px]"
            >
              <TileLayer
                attribution="© OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={POSITION}>
                <Popup>SportsHub — Narsingdi Sports City</Popup>
              </Marker>
            </MapContainer>
          </div>

          {/* Info Bento Card */}
          <div className="club-card p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-2xl font-bold text-base-content">
                  Narsingdi Sports Club
                </h3>
                <span className="inline-flex items-center gap-1.5 bg-club-100 text-success border border-club-200 px-2.5 py-1 text-xs rounded-full font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-success" />
                  Open daily
                </span>
              </div>
              <p className="text-sm text-ink-muted mt-2 leading-relaxed">
                Drop in for a quick match, reserve a weekly training slot, or
                check in with our front desk for tournament registration.
              </p>

              <dl className="mt-6 pt-6 border-t border-base-300/80 space-y-4">
                {DETAILS.map((item) => (
                  <div key={item.label} className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-club-100 border border-club-200 flex items-center justify-center shrink-0">
                      <item.icon className="w-4 h-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <dt className="text-xs font-medium text-ink-muted">
                        {item.label}
                      </dt>
                      <dd className="text-sm font-medium text-base-content break-words">
                        {item.value}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>

            <a
              href="https://maps.google.com/?q=23.9322,90.7151"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full py-3 px-5 rounded-xl club-btn-primary text-sm font-semibold"
            >
              Get directions
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LocationSection;
