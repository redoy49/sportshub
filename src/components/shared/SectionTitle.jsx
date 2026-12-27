const SectionTitle = ({ title, subtitle, align = "left", className = "" }) => {
  const alignment =
    align === "center" ? "text-center mx-auto" : "text-left";

  return (
    <div className={`max-w-2xl ${alignment} ${className}`}>
      <h2 className="font-display text-2xl sm:text-3xl lg:text-[2.25rem] font-bold text-base-content leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-2.5 text-sm sm:text-base text-ink-muted leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default SectionTitle;
