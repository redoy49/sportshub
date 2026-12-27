const PageHeader = ({ badge, title, accentTitle, subtitle, meta }) => {
  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-24 sm:pt-28 pb-4">
      <header
        className="relative overflow-hidden rounded-3xl border border-club-200/90 px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14"
        style={{
          backgroundImage:
            "linear-gradient(125deg, #f3f9ec 0%, #e7f2da 48%, #fbfdf8 100%)",
        }}
      >
        {/* Soft ambient glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-16 w-[380px] h-[380px] rounded-full bg-[#4f8a4f]/12 blur-[100px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-[8%] w-[320px] h-[220px] rounded-full bg-[#dff2b0]/45 blur-[90px]"
        />

        {/* Subtle architectural grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(79,138,79,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(79,138,79,0.06) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage:
              "linear-gradient(to bottom, transparent 0%, black 40%, black 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, black 40%, black 100%)",
          }}
        />

        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {badge && (
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 border border-club-200 text-[11px] font-semibold tracking-[0.14em] uppercase text-primary shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                {badge}
              </span>
            )}
            {meta}
          </div>

          <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-bold leading-[1.06] tracking-[-0.03em] text-base-content">
            {title}
            {accentTitle && (
              <>
                <br />
                <span className="text-primary font-semibold italic">
                  {accentTitle}
                </span>
              </>
            )}
          </h1>

          {subtitle && (
            <p className="text-sm sm:text-base lg:text-lg text-ink-muted leading-relaxed max-w-xl">
              {subtitle}
            </p>
          )}
        </div>
      </header>
    </section>
  );
};

export default PageHeader;
