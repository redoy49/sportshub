import { Link } from "react-router";
import { FaFacebookF, FaTwitter, FaInstagram, FaGithub } from "react-icons/fa";
import { MapPin, Mail, Phone } from "lucide-react";

const QUICK_LINKS = [
  { to: "/", label: "Home" },
  { to: "/courts", label: "Courts & Booking" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/support", label: "Support & FAQ" },
];

const SOCIAL_LINKS = [
  { icon: FaFacebookF, label: "Facebook", href: "https://facebook.com" },
  { icon: FaTwitter, label: "Twitter", href: "https://twitter.com" },
  { icon: FaInstagram, label: "Instagram", href: "https://instagram.com" },
  { icon: FaGithub, label: "GitHub", href: "https://github.com/redoy49/sportshub" },
];

const Footer = () => {
  return (
    <footer className="relative mt-20 overflow-hidden bg-[#0f172a] text-gray-300">
      {/* Original Ambient Green Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[-200px] left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-green-500/20 blur-[180px] rounded-full"
      />

      <div className="relative z-10 border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.9fr_1.1fr_1fr]">
            {/* Brand */}
            <div className="space-y-4">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <span className="inline-flex w-8 h-8 rounded-lg bg-accent text-accent-content font-display font-bold items-center justify-center text-sm">
                  SH
                </span>
                <span className="font-display text-xl font-bold tracking-tight text-white">
                  SportsHub
                </span>
              </Link>
              <p className="text-sm text-gray-400 leading-relaxed max-w-sm">
                A modern sports club platform where players reserve courts in
                seconds, manage memberships, and stay connected with every club
                update.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h2 className="text-sm font-semibold text-white mb-4">
                Quick links
              </h2>
              <ul className="space-y-2.5 text-sm">
                {QUICK_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-gray-400 hover:text-green-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h2 className="text-sm font-semibold text-white mb-4">Contact</h2>
              <ul className="space-y-3 text-sm text-gray-400">
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                  <span>Narsingdi Sports City, Dhaka, Bangladesh</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-green-400 shrink-0" />
                  <a
                    href="mailto:info@sportshub.com"
                    className="hover:text-green-400 transition-colors break-all"
                  >
                    info@sportshub.com
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-green-400 shrink-0" />
                  <span className="tabular-nums">+880 1234 567 890</span>
                </li>
              </ul>
            </div>

            {/* Social */}
            <div>
              <h2 className="text-sm font-semibold text-white mb-4">Connect</h2>
              <div className="flex gap-2.5">
                {SOCIAL_LINKS.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={item.label}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 backdrop-blur border border-white/10 text-gray-400 hover:text-green-400 hover:border-green-400 transition-all duration-200 hover:shadow-[0_0_8px_rgba(34,197,94,0.35)]"
                  >
                    <item.icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-4 leading-relaxed">
                Open daily · 6:00 AM – 11:00 PM
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
            <p>© {new Date().getFullYear()} SportsHub. All rights reserved.</p>
            <p>Built for members, players &amp; club admins.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
