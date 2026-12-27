import { useState } from "react";
import { ChevronDown, Mail, Phone, Clock, Send, Search } from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../../components/shared/PageHeader";
import tennisHeaderPhoto from "../../assets/tennis2.jpg";

const FAQ_DATA = [
  {
    question: "How does court booking and approval work?",
    answer:
      "Pick a court, date, and one or more hourly slots from the Courts page. Requests start as Pending until a club admin approves them, after which members can complete payment inside the dashboard.",
  },
  {
    question: "How do I update my billing or payment details?",
    answer:
      "Payment is processed securely per booking through Stripe Checkout, so no card details are stored inside your SportsHub profile.",
  },
  {
    question: "Can I cancel a pending or approved booking?",
    answer:
      "Yes. Open Pending Bookings or Approved Bookings in your dashboard and click Cancel on any unpaid reservation.",
  },
  {
    question: "Where do I apply discount coupons?",
    answer:
      "Copy any active coupon code from the Promotions section on the home page and apply it during the payment step.",
  },
  {
    question: "Which is better: short-term or long-term membership?",
    answer:
      "Memberships unlock confirmed booking history, payment receipts, and recurring court access, ideal for weekly players.",
  },
  {
    question: "How quickly does club support respond?",
    answer:
      "Submit a message using the form beside these FAQs and our club desk replies within 24 hours.",
  },
];

const SupportFAQ = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [faqSearch, setFaqSearch] = useState("");
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const q = faqSearch.trim().toLowerCase();
  const filteredFaqs = FAQ_DATA.filter(
    (item) =>
      !q ||
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q)
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success("Message sent! Our team will respond within 24 hours.");
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <section className="pb-20 bg-base-100">
      <PageHeader
        badge="Support"
        title="Questions answered"
        accentTitle="from the club desk"
        subtitle="Clear answers about court bookings, approvals, promo codes, and club hours."
        image={tennisHeaderPhoto}
        meta={
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-accent text-accent-content text-xs font-semibold tabular-nums">
            {filteredFaqs.length}{" "}
            {filteredFaqs.length === 1 ? "answer" : "answers"}
          </span>
        }
      />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-10 space-y-8">
        <div className="space-y-4">
          <label className="relative block max-w-md">
            <span className="sr-only">Search FAQs</span>
            <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              placeholder="Search questions (e.g. coupon, cancel)..."
              value={faqSearch}
              onChange={(e) => {
                setFaqSearch(e.target.value);
                setActiveIndex(0);
              }}
              className="w-full h-10 pl-10 pr-4 rounded-xl border border-base-300 bg-white text-sm shadow-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </label>
        </div>

        <div className="grid lg:grid-cols-[1.25fr_0.95fr] gap-6 lg:gap-8 items-start">
          {/* FAQ Accordion */}
          <div className="space-y-3">
            {filteredFaqs.length === 0 ? (
              <div className="club-card p-8 text-center text-sm text-ink-muted">
                No matching questions found. Send us a message using the form.
              </div>
            ) : (
              filteredFaqs.map((faq, index) => {
                const isOpen = activeIndex === index;
                return (
                  <div
                    key={faq.question}
                    className={`club-card overflow-hidden transition-colors ${
                      isOpen ? "border-primary/60" : ""
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setActiveIndex(isOpen ? null : index)}
                      className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                    >
                      <span className="font-medium text-base-content text-sm sm:text-base">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-primary shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-5 text-sm text-ink-muted leading-relaxed border-t border-base-200 pt-3">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Right Column Bento: Contact Form + Direct Desk Info */}
          <div className="space-y-5">
            <div className="club-card p-6 sm:p-7">
              <h3 className="font-display text-xl font-bold text-base-content">
                Send us a message
              </h3>
              <p className="text-sm text-ink-muted mt-1 mb-5">
                Questions about a booking or group event? Drop us a note.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-ink-muted">
                      Name
                    </span>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="Your name"
                      className="w-full h-11 px-3.5 rounded-xl border border-base-300 bg-white text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-ink-muted">
                      Email
                    </span>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, email: e.target.value }))
                      }
                      placeholder="you@example.com"
                      className="w-full h-11 px-3.5 rounded-xl border border-base-300 bg-white text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-ink-muted">
                    Message
                  </span>
                  <textarea
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, message: e.target.value }))
                    }
                    placeholder="How can we help?"
                    className="w-full p-3.5 rounded-xl border border-base-300 bg-white text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </label>

                <button
                  type="submit"
                  className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-full club-btn-primary text-sm font-semibold cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Send message
                </button>
              </form>
            </div>

            <div className="club-card-dark p-6 space-y-3 text-sm">
              <p className="font-display text-base font-semibold text-white">
                Direct club desk
              </p>
              <div className="flex items-center gap-2.5 text-neutral-content/80">
                <Mail className="w-4 h-4 text-accent shrink-0" />
                <span>info@sportshub.com</span>
              </div>
              <div className="flex items-center gap-2.5 text-neutral-content/80">
                <Phone className="w-4 h-4 text-accent shrink-0" />
                <span className="tabular-nums">+880 1234 567 890</span>
              </div>
              <div className="flex items-center gap-2.5 text-neutral-content/80">
                <Clock className="w-4 h-4 text-accent shrink-0" />
                <span>Daily · 6:00 AM – 11:00 PM</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SupportFAQ;
