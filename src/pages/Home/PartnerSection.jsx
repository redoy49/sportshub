import Marquee from "react-fast-marquee";

const PARTNERS = [
  {
    name: "Slack",
    url: "https://raw.githubusercontent.com/prebuiltui/prebuiltui/main/assets/companyLogo/slack.svg",
  },
  {
    name: "Framer",
    url: "https://raw.githubusercontent.com/prebuiltui/prebuiltui/main/assets/companyLogo/framer.svg",
  },
  {
    name: "Netflix",
    url: "https://raw.githubusercontent.com/prebuiltui/prebuiltui/main/assets/companyLogo/netflix.svg",
  },
  {
    name: "Google",
    url: "https://raw.githubusercontent.com/prebuiltui/prebuiltui/main/assets/companyLogo/google.svg",
  },
  {
    name: "LinkedIn",
    url: "https://raw.githubusercontent.com/prebuiltui/prebuiltui/main/assets/companyLogo/linkedin.svg",
  },
  {
    name: "Instagram",
    url: "https://raw.githubusercontent.com/prebuiltui/prebuiltui/main/assets/companyLogo/instagram.svg",
  },
  {
    name: "Facebook",
    url: "https://raw.githubusercontent.com/prebuiltui/prebuiltui/main/assets/companyLogo/facebook.svg",
  },
];

const PartnerSection = () => {
  return (
    <section className="bg-base-200/70 border-y border-base-300/80 py-10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <p className="text-center text-sm font-medium text-ink-muted mb-7">
          Trusted by local teams, sponsors, and sports organizations
        </p>

        <div className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 bg-gradient-to-r from-[#f4f6f1] to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 bg-gradient-to-l from-[#f4f6f1] to-transparent z-10" />

          <Marquee speed={32} pauseOnHover gradient={false}>
            {PARTNERS.map((partner) => (
              <div
                key={partner.name}
                className="mx-9 sm:mx-12 flex items-center justify-center"
              >
                <img
                  src={partner.url}
                  alt={partner.name}
                  draggable="false"
                  loading="lazy"
                  className="h-7 sm:h-8 w-auto object-contain grayscale opacity-65 hover:grayscale-0 hover:opacity-100 transition duration-200"
                />
              </div>
            ))}
          </Marquee>
        </div>
      </div>
    </section>
  );
};

export default PartnerSection;
