import React from "react";
import about from "../../assets/about.avif";
import SectionTitle from "../../components/shared/SectionTitle";

const CLUB_STATS = [
  { value: "10+", label: "Years Experience", mobileLabel: "Years" },
  { value: "500+", label: "Active Members", mobileLabel: "Members", highlight: true },
  { value: "15+", label: "Courts Available", mobileLabel: "Courts" },
];

const AboutSection = () => {
  return (
    <section className="relative overflow-hidden bg-base-100">

      {/* soft background glow (match hero) */}
      <div
        className="absolute inset-0 z-0"
        style={{
          background: `
            radial-gradient(
              circle at 30% 40%,
              rgba(162,203,139,0.25) 0%,
              rgba(199,234,187,0.15) 30%,
              transparent 65%
            )
          `,
        }}
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-16 flex flex-col-reverse lg:flex-row items-center gap-10 lg:gap-14">

        {/* Image */}
        <div className="flex-1 w-full">
          <div className="relative group">

            {/* image glow */}
            <div className="absolute -inset-3 bg-gradient-to-r from-[#4f8a4f] via-[#8ec16d] to-[#dff2b0] opacity-25 blur-2xl rounded-3xl"></div>

            <img
              src={about}
              alt="Our sports club facility"
              className="relative w-full h-auto rounded-3xl shadow-xl border border-white/40 object-cover transition duration-500 group-hover:scale-[1.03]"
              loading="lazy"
            />
          </div>
        </div>

        {/* Text */}
        <div className="flex-1 space-y-6 text-left">

          {/* badge */}
          <span className="inline-block text-sm font-semibold text-primary bg-club-100 px-3 py-1 rounded-full">
            Our Story
          </span>

          <SectionTitle
            title="Discover the Heart of Our Club"
            subtitle="10+ Years of Empowering the Community Through Sports"
          />

          {/* accent line */}
          <div className="w-16 h-1 rounded-full bg-gradient-to-r from-[#4f8a4f] to-[#8ec16d]"></div>

          <p className="text-gray-600 leading-relaxed text-sm sm:text-base md:text-lg">
            Since day one, our mission has been to create a welcoming space for
            athletes of all levels. Whether you're a beginner or a seasoned
            competitor, our club is built to elevate your game and build
            lifelong connections.
          </p>

          <p className="text-gray-600 leading-relaxed text-sm sm:text-base md:text-lg">
            With professional coaching, organized tournaments, and modern
            facilities, we’re more than just a club—we’re a vibrant community
            united by a passion for sports.
          </p>

          {/* Option 3: Single Rounded Stats Card (always 3-in-a-row on mobile) */}
          <div className="pt-2">
            <div className="grid grid-cols-3 bg-white border border-base-300 rounded-2xl py-4 sm:py-5 px-2 sm:px-3 shadow-xs text-center">
              {CLUB_STATS.map((stat, i) => (
                <div
                  key={stat.label}
                  className={`px-1.5 sm:px-3 ${
                    i > 0 ? "border-l border-dashed border-base-300" : ""
                  }`}
                >
                  <p
                    className={`font-display text-2xl sm:text-3xl font-extrabold tabular-nums leading-tight ${
                      stat.highlight
                        ? "inline-block bg-accent text-accent-content px-2.5 sm:px-3.5 py-0.5 rounded-full"
                        : "text-base-content"
                    }`}
                  >
                    {stat.value}
                  </p>
                  <p className="text-[11px] sm:text-xs font-medium text-ink-muted mt-1.5">
                    <span className="sm:hidden">{stat.mobileLabel}</span>
                    <span className="hidden sm:inline">{stat.label}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default AboutSection;