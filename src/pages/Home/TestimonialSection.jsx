import Marquee from "react-fast-marquee";
import { BadgeCheck, Star } from "lucide-react";
import SectionTitle from "../../components/shared/SectionTitle";
import fallbackImage from "../../assets/profileFallback.png";

const TESTIMONIALS = [
  {
    name: "Maya Patel",
    username: "@mayapatel",
    sport: "Badminton",
    image:
      "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=200&auto=format&fit=crop&q=60",
    text: "Booking our Thursday badminton doubles went from a messy group chat to two clicks.",
  },
  {
    name: "Sophia Carter",
    username: "@sophiacodes",
    sport: "Tennis",
    image:
      "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=200&auto=format&fit=crop&q=60",
    text: "Approvals and payment receipts are all in one dashboard. Zero confusion.",
  },
  {
    name: "Ethan Walker",
    username: "@ethanwrites",
    sport: "Basketball",
    image:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=60",
    text: "Clean layout, fast loading on my phone, and courts are always well kept.",
  },
  {
    name: "Liam Brooks",
    username: "@liambrooks",
    sport: "Squash",
    image:
      "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&auto=format&fit=crop&q=60",
    text: "Our regular club squad uses SportsHub every single weekend now.",
  },
  {
    name: "Emma Watson",
    username: "@emmawatson",
    sport: "Tennis",
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=60",
    text: "Announcements keep everyone synced on rain delays and tournament brackets.",
  },
  {
    name: "Noah Smith",
    username: "@noahsmith",
    sport: "Badminton",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=60",
    text: "Easily the smoothest sports facility booking app in our area.",
  },
];

const TestimonialCard = ({ item }) => (
  <figure className="club-card club-card-interactive p-5 mx-2.5 w-[290px] sm:w-[320px] shrink-0 flex flex-col justify-between gap-4">
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-0.5 text-primary" aria-label="5 out of 5 stars">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className="w-3.5 h-3.5 fill-primary text-primary" />
        ))}
      </div>
      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-club-100 text-primary">
        {item.sport}
      </span>
    </div>

    <blockquote className="text-sm text-base-content/85 leading-relaxed line-clamp-3">
      “{item.text}”
    </blockquote>

    <figcaption className="flex items-center gap-3 pt-2 border-t border-base-200">
      <img
        src={item.image}
        alt={item.name}
        loading="lazy"
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = fallbackImage;
        }}
        className="w-10 h-10 rounded-full object-cover shrink-0 border border-base-300"
      />
      <div className="min-w-0">
        <div className="flex items-center gap-1">
          <p className="text-sm font-semibold text-base-content truncate">
            {item.name}
          </p>
          <BadgeCheck className="w-3.5 h-3.5 text-primary shrink-0" />
        </div>
        <p className="text-xs text-ink-muted truncate">{item.username}</p>
      </div>
    </figcaption>
  </figure>
);

const TestimonialSection = () => {
  return (
    <section className="py-20 lg:py-24 bg-base-100 overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 mb-10">
        <SectionTitle
          title="What members say"
          subtitle="Feedback from players, league regulars, and club organizers."
        />
      </div>

      <div
        className="space-y-4 overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)",
        }}
      >
        <Marquee pauseOnHover speed={34} gradient={false}>
          {TESTIMONIALS.map((item) => (
            <TestimonialCard key={item.username} item={item} />
          ))}
        </Marquee>

        <Marquee pauseOnHover speed={30} direction="right" gradient={false}>
          {[...TESTIMONIALS].reverse().map((item) => (
            <TestimonialCard key={`rev-${item.username}`} item={item} />
          ))}
        </Marquee>
      </div>
    </section>
  );
};

export default TestimonialSection;
