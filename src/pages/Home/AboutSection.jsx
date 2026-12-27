import { CheckCircle2, Trophy, Users, LayoutGrid } from "lucide-react";
import squash from "../../assets/squash.webp";
import SectionTitle from "../../components/shared/SectionTitle";

const PILLARS = [
  "Certified coaching for beginners & league players",
  "Structured tournament brackets & seasonal ladders",
  "Transparent hourly pricing with instant status tracking",
];

const AboutSection = () => {
  return (
    <section className="py-20 lg:py-24 bg-base-100">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        <SectionTitle
          title="Built for players, teams, and daily club rhythm"
          subtitle="A single sports community designed to keep courts full, schedules fair, and matches memorable."
        />

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-5">
          {/* Large photo feature */}
          <div className="md:col-span-7 relative rounded-2xl overflow-hidden border border-base-300 shadow-xs min-h-[280px] sm:min-h-[340px]">
            <img
              src={squash}
              alt="Players competing on an indoor court at SportsHub"
              className="w-full h-full object-cover"
              loading="lazy"
            />
            <span className="absolute top-4 left-4 bg-white/85 backdrop-blur-md text-base-content border border-white/60 px-3 py-1 text-xs rounded-full font-medium shadow-xs">
              Indoor &amp; outdoor venues
            </span>
            <div
              className="absolute inset-x-0 bottom-0 p-6 text-white"
              style={{
                backgroundImage:
                  "linear-gradient(to top, rgb(15 23 42 / 0.85) 0%, transparent 100%)",
              }}
            >
              <p className="font-display text-xl font-semibold">
                All-weather courts &amp; modern locker rooms
              </p>
              <p className="text-sm text-white/80 mt-1">
                Maintained daily for grip, lighting, and comfortable play.
              </p>
            </div>
          </div>

          {/* Dark editorial pillar tile */}
          <div className="md:col-span-5 club-card-dark p-7 flex flex-col justify-between gap-6">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-white leading-snug">
                More than a court rental desk
              </h3>
              <p className="mt-2.5 text-sm text-neutral-content/75 leading-relaxed">
                From casual evening rallies to weekend club finals, every tool
                keeps players and admins coordinated without group-chat chaos.
              </p>
            </div>

            <ul className="space-y-3 text-sm text-neutral-content/90">
              {PILLARS.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Stat tile 1 (lime gradient accent) */}
          <div className="md:col-span-4 club-card-lime p-6 flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-accent-content/75">
                Club heritage
              </p>
              <p className="font-display text-4xl font-bold tabular-nums mt-1">
                10+
              </p>
              <p className="text-xs text-accent-content/75 mt-1">
                Years serving the community
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-accent-content/10 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5 text-accent-content" />
            </div>
          </div>

          {/* Stat tile 2 */}
          <div className="md:col-span-4 club-card p-6 flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-ink-muted">
                Active players
              </p>
              <p className="font-display text-4xl font-bold text-base-content tabular-nums mt-1">
                500+
              </p>
              <p className="text-xs text-ink-muted mt-1">
                Registered members &amp; regulars
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-club-100 border border-club-200 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5 text-primary" />
            </div>
          </div>

          {/* Stat tile 3 */}
          <div className="md:col-span-4 club-card p-6 flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-ink-muted">
                Playable spaces
              </p>
              <p className="font-display text-4xl font-bold text-base-content tabular-nums mt-1">
                15+
              </p>
              <p className="text-xs text-ink-muted mt-1">
                Indoor &amp; outdoor courts daily
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-club-100 border border-club-200 flex items-center justify-center shrink-0">
              <LayoutGrid className="w-5 h-5 text-primary" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
