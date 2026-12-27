import { lazy, Suspense } from "react";
import HeroSection from "./HeroSection";
import AboutSection from "./AboutSection";
import PartnerSection from "./PartnerSection";

const HowItWorksSection = lazy(() => import("./HowItWorksSection"));
const LocationSection = lazy(() => import("./LocationSection"));
const PromotionSection = lazy(() => import("./PromotionSection"));
const TestimonialSection = lazy(() => import("./TestimonialSection"));
const BlogSection = lazy(() => import("./BlogSection"));
const NewsletterSection = lazy(() => import("./NewsLetter"));

const SectionFallback = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
    <div className="h-6 w-48 rounded-full bg-base-200 animate-pulse mb-6" />
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div className="h-44 rounded-2xl bg-base-200/80 animate-pulse" />
      <div className="h-44 rounded-2xl bg-base-200/80 animate-pulse" />
      <div className="h-44 rounded-2xl bg-base-200/80 animate-pulse hidden lg:block" />
    </div>
  </div>
);

const Home = () => {
  return (
    <div>
      <HeroSection />
      <AboutSection />
      <PartnerSection />
      <Suspense fallback={<SectionFallback />}>
        <HowItWorksSection />
        <LocationSection />
        <PromotionSection />
        <TestimonialSection />
        <BlogSection />
        <NewsletterSection />
      </Suspense>
    </div>
  );
};

export default Home;
