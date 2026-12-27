import React from "react";
import about from "../../assets/about.avif";
import SectionTitle from "../../components/shared/SectionTitle";
import OrbitRingStats from "../../components/OrbitRingStats";

const CLUB_STATS = [
  { label: "Years Experience", value: 10, max: 12, unit: "+", orbit: "Years Experience" },
  { label: "Active Members", value: 500, max: 600, unit: "+", orbit: "Active Members" },
  { label: "Courts Available", value: 15, max: 20, unit: "+", orbit: "Courts Available" },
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

          {/* Orbit Ring Stats */}
          <div className="pt-4">
            <OrbitRingStats
              rings={CLUB_STATS}
              theme="paper"
              label="Club statistics"
            />
          </div>

        </div>
      </div>
    </section>
  );
};

export default AboutSection;