import { Link } from "react-router";
import { CalendarDays, CheckCircle2, CreditCard, ArrowRight } from "lucide-react";
import SectionTitle from "../../components/shared/SectionTitle";

const STEPS = [
  {
    number: "01",
    icon: CalendarDays,
    title: "Pick a court & slot",
    description:
      "Browse badminton, tennis, basketball, or squash courts and select one or more open hourly slots.",
  },
  {
    number: "02",
    icon: CheckCircle2,
    title: "Get admin approval",
    description:
      "Submit your booking request. Our club desk confirms slot availability with zero double-booking risk.",
  },
  {
    number: "03",
    icon: CreditCard,
    title: "Pay online & play",
    description:
      "Apply any active promo code at Stripe checkout, save your receipt, and walk straight onto the court.",
  },
];

const HowItWorksSection = () => {
  return (
    <section className="py-16 lg:py-20 bg-base-100 border-b border-base-300/60">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <SectionTitle
            title="How booking works"
            subtitle="From picking your court to stepping on the floor in three simple steps."
          />

          <Link
            to="/courts"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline shrink-0"
          >
            Browse courts
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="relative grid md:grid-cols-3 gap-5">
          {/* Connecting hairline on desktop */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-11 left-[18%] right-[18%] h-px bg-gradient-to-r from-base-300 via-primary/40 to-base-300"
          />

          {STEPS.map((step) => (
            <div
              key={step.number}
              className="club-card relative z-10 p-6 sm:p-7 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="w-11 h-11 rounded-2xl bg-club-100 border border-club-200 flex items-center justify-center shrink-0">
                  <step.icon className="w-5 h-5 text-primary" />
                </div>
                <span className="font-display text-2xl font-bold text-primary/35 tabular-nums">
                  {step.number}
                </span>
              </div>

              <div className="space-y-1.5">
                <h3 className="font-display text-lg font-bold text-base-content">
                  {step.title}
                </h3>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
