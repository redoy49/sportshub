# SportsHub

SportsHub is the frontend web app for a single sports club booking system. It lets club owners list their own badminton, tennis, basketball, and squash courts, approve hourly booking requests, run promo codes, and track revenue. Players check open slots, send a booking request, and pay online through Stripe after an admin approves it.

The backend API lives in a separate repo: [sportshub-server](https://github.com/redoy49/sportshub-server).

Live site: https://athletohub.web.app/

Demo Super Admin account: `superadmin@gmail.com` / `superadmin`

## How booking works

This is not a marketplace where random owners list venues. One club owns the courts, and groups book them by the hour.

```mermaid
flowchart LR
  A["Player opens /courts"] --> B["Picks date and slots in calendar modal"]
  B --> C["Sends booking request (pending)"]
  C --> D["Admin approves request"]
  D --> E["Player account becomes member"]
  E --> F["Member pays via Stripe with optional coupon"]
  F --> G["Booking confirmed and counted in revenue"]
```

## Roles

- **Player (user):** Browses courts, sends booking requests, tracks or cancels pending requests, and reads club announcements.
- **Member:** Unlocks after the first approved booking. Can pay for approved slots with Stripe, apply coupons, view confirmed bookings, and switch payment history between table and card views.
- **Admin:** Sees revenue KPIs, booking status bars, a court breakdown donut chart, and a popular time slots bar chart. Handles booking approvals (single or bulk), court CRUD, coupons, members, users, announcements, and CSV exports.

## Main pages

- `/` Landing page with hero card stack, club story and stats rings, partner marquee, 3-step booking guide, Narsingdi dotted map, promo passes, testimonials, latest blog posts, and newsletter form.
- `/courts` Filterable court catalog with URL-synced search, sport tabs, price sort, and a two-panel calendar plus time slot booking modal.
- `/blogs/:id` Full article reader with a share link button, booking CTA, and related posts.
- `/support` Searchable FAQ and contact form.
- `/login` and `/register` Split-card auth screens powered by Firebase. Login redirects to `/dashboard` by default.
- `/dashboard` Role-based workspace with lazy-loaded views so players do not download admin charting code (`recharts`).

## Tech stack

React 19, Vite 7, React Router 7, Tailwind CSS v4, DaisyUI v5, TanStack Query v5, Axios, React Hook Form, Firebase Auth, Stripe, Recharts, Lucide React, Framer Motion, Dotted Map, Swiper, React Fast Marquee, React Hot Toast, and SweetAlert2.

## Local setup

```bash
git clone https://github.com/redoy49/sportshub.git
cd sportshub
npm install
```

Create a `.env` file in the project root with your Firebase and Stripe keys (`VITE_FIREBASE_*`, `VITE_STRIPE_PUBLISHABLE_KEY`, and optionally `VITE_API_URL` if you want to point at a local server instead of `https://sportshub-nine.vercel.app`).

```bash
npm run dev      # start dev server
npm run lint     # run ESLint
npm run build    # production build
```

## Folder layout

```text
src/
├── assets/       # Local images (.webp, .avif, .jpg, .svg)
├── components/   # Navbar, Footer, PageHeader, BookingCalendar, BulkActionBar, WorldMap, OrbitRingStats
├── context/      # Firebase auth context and provider
├── data/         # Blog article data
├── hooks/        # useAuth, useRole, useAxios, useAxiosSecure, useAnnouncements
├── layouts/      # RootLayout and DashboardLayout
├── pages/        # Home, Courts, Blog, Support, Login, Register, Dashboard, Error/Forbidden
├── routes/       # AppRoutes and Private/Member/Admin guards
└── utils/        # Currency, date, and CSV download helpers
```

## Design notes

The UI uses a small light palette with `#4F8A4F` as the primary green, `#3F7240` on hover, `#DFF2B0` for soft accents, and `#0F172A` for dark headers and the footer. Display headings use Outfit, body text uses Figtree, and buttons use pill corners (`rounded-full`) across public and dashboard screens.
