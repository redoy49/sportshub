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
    <section className="py-12 lg:py-14 bg-base-100">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div
          className="rounded-3xl border border-base-300/80 py-8 sm:py-9 px-4 sm:px-8 shadow-xs overflow-hidden"
          style={{
            backgroundImage:
              "linear-gradient(180deg, #f7faf4 0%, #f1f6ec 100%)",
          }}
        >
          <p className="text-center text-sm font-medium text-ink-muted mb-6">
            Trusted by local teams, sponsors, and sports organizations
          </p>

          <div
            className="relative overflow-hidden"
            style={{
              maskImage:
                "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
            }}
          >
            <Marquee speed={32} pauseOnHover gradient={false}>
              {PARTNERS.map((partner) => (
                <div
                  key={partner.name}
                  className="mx-3 sm:mx-4 px-5 py-3 rounded-2xl bg-white/85 border border-base-300/70 shadow-xs flex items-center justify-center transition hover:border-primary/40 hover:bg-white"
                >
                  <img
                    src={partner.url}
                    alt={partner.name}
                    draggable="false"
                    loading="lazy"
                    className="h-6 sm:h-7 w-auto object-contain grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition duration-200"
                  />
                </div>
              ))}
            </Marquee>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PartnerSection;
