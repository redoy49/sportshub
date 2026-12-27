const PageHeader = ({ badge, title, accentTitle, subtitle, meta }) => {
  return (
    <header
      className="relative overflow-hidden text-white pt-28 pb-14 sm:pt-32 sm:pb-16 lg:pb-20 border-b border-white/10"
      style={{
        backgroundImage:
          "linear-gradient(125deg, #13251e 0%, #0f172a 52%, #0c1424 100%)",
      }}
    >
      {/* Soft pine ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-20 w-[460px] h-[460px] rounded-full bg-[#4f8a4f]/28 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 right-[10%] w-[360px] h-[240px] rounded-full bg-[#dff2b0]/10 blur-[100px]"
      />

      {/* Subtle architectural grid floor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "52px 52px",
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 45%, black 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 45%, black 100%)",
        }}
      />

      {/* Consistent inner content width matching the rest of the site */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="max-w-2xl space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            {badge && (
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/15 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#dff2b0] backdrop-blur-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-[#dff2b0]" />
                {badge}
              </span>
            )}
            {meta}
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.06] tracking-[-0.03em] text-white">
            {title}
            {accentTitle && (
              <>
                <br />
                <span className="text-[#dff2b0] font-semibold italic">
                  {accentTitle}
                </span>
              </>
            )}
          </h1>

          {subtitle && (
            <p className="text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed max-w-xl">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </header>
  );
};

export default PageHeader;
