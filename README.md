# SportsHub — Sports Club Management & Court Booking System

**SportsHub** is a single sports club management and court booking platform built for commercial indoor/outdoor clubs (such as badminton, tennis, basketball, and squash venues — similar to real-world turf and club rental businesses).

Instead of juggling phone calls, paper logs, and group chats, club owners manage facilities, approve hourly slot reservations, run promo coupons, and track revenue from one dashboard — while players browse live availability, book slots online, and pay securely after approval.

---

## Live Demo

- **Live Website:** https://athletohub.web.app/
- **Admin Demo Credentials:**
  - Email: `sportshub@gmail.com`
  - Password: `sportshub`

---

## How It Works (Booking & Revenue Flow)

SportsHub operates as a **direct-to-club booking system**: the club owner (Admin) lists their own courts with hourly rates and time slots, and players reserve those slots online.

```mermaid
flowchart LR
  A["Player browses /courts"] --> B["Selects date & slots via Calendar"]
  B --> C["Submits booking request (Pending)"]
  C --> D["Admin reviews & approves"]
  D --> E["User becomes Club Member"]
  E --> F["Member pays via Stripe + optional coupon"]
  F --> G["Booking Confirmed & Revenue recorded"]
```

- **Whose courts?** The club owner's own courts (managed in Admin → *Manage Courts*).
- **Who books?** Casual players, friend groups, office teams, coaches, and tournament squads looking for hourly floodlit/indoor slots.
- **How revenue works:** Every confirmed booking fee (`৳ rate × selected slots`) is processed directly through Stripe and tracked in the Admin Revenue Analytics chart.

---

## Role-Based Capabilities

| Role | What they can do |
| --- | --- |
| **Player (User)** | Browse & filter courts, pick dates/slots in the calendar modal, submit booking requests, track/cancel pending requests, read club announcements. |
| **Club Member** | Everything a Player can do (unlocked after first approved booking), plus Stripe checkout for approved bookings, coupon redemption, confirmed booking history, and payment receipts (table & card toggle). |
| **Admin (Club Owner)** | Full dashboard with revenue KPIs, pending approval alerts, booking status breakdown, top booked court insight, CSV-exportable Recharts revenue chart, quick actions, booking approvals, court CRUD, coupon management, member/user directories with avatars, and club announcements. |

---

## Key Features

- **Interactive Court Booking (`/courts`)**
  - Segmented sport category filter pills with live counts, search, price sort, and URL-synced query parameters (`?search=&type=&sort=&page=`).
  - Sport-matched fallback photography and clickable inline time-slot previews.
  - Two-panel booking modal featuring a custom zero-dependency **Booking Calendar** (circular selected date, today ring indicator, disabled past dates, month-sync reset) and multi-select **Pick a time** slot pills with live total breakdown.
- **Editorial Marketing Pages**
  - Hero with interactive card stack and quick sport filter pills.
  - Club story with animated `OrbitRingStats` rolling gauges.
  - Modernized partner logo marquee with seamless `autoFill` scrolling.
  - 3-step *How booking works* strip, Narsingdi dotted `WorldMap` location card, perforated digital *Club Passes* promo tickets, rated testimonials marquee, dedicated **`/blogs/:id`** article reader page, newsletter section, and searchable **`/support`** FAQ.
- **Cohesive Dashboards (`/dashboard`)**
  - Role-based sidebar navigation, avatar dropdown with live role badge & real quick links, and lazy-split role views (`UserProfile`, `MemberProfile`, `AdminProfile`) so players never download admin charting bundles (`recharts`).
  - Conditional action banners (pending approvals for admins, unpaid approved bookings for members, pending requests for players) and latest club announcement cards.
- **Performance & Accessibility**
  - Route-level `React.lazy` + `Suspense` code-splitting with explicit catch-all 404 route.
  - Optimized `.webp` imagery (`basketball.webp`, `tennis.webp`, `squash.webp`).
  - Native `<dialog closedby="any">` modals, semantic headings, keyboard-accessible tables, and `prefers-reduced-motion` support.

---

## Design System (Club Pine)

- **Primary Accent:** `#4F8A4F` (hover `#3F7240`)
- **Soft Accent / Lime:** `#DFF2B0` / `#E8F5DC`
- **Dark Surface:** `#0F172A` (Footer, PageHeader banners, auth side panels, featured pass)
- **Canvas & Borders:** `#FBFBF9` canvas, `#FFFFFF` cards, `#E2E8E2` hairlines
- **Typography:** `Outfit` (display headings) + `Figtree` (body/UI) + `tabular-nums` for prices/dates
- **Component Style:** `rounded-full` primary/secondary buttons, `rounded-2xl`/`rounded-3xl` cards with subtle linear gradients and `shadow-xs`.

---

## Tech Stack

- **Frontend:** React 19, Vite 7, React Router 7, Tailwind CSS v4, DaisyUI v5
- **State & Data:** TanStack Query v5, Axios (with Firebase token interceptor), React Hook Form
- **Payments & Auth:** Firebase Authentication, Stripe (`@stripe/react-stripe-js`)
- **UI & Visualization:** Lucide React, Recharts, Framer Motion, Dotted Map, Swiper, React Fast Marquee, React Hot Toast, SweetAlert2
- **Backend (Separate Service):** Node.js, Express, MongoDB REST API

---

## Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/redoy49/sportshub.git
   cd sportshub
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env` file in the project root with your Firebase and Stripe keys (`VITE_FIREBASE_*`, `VITE_STRIPE_PK`, etc.).

4. **Start the dev server:**
   ```bash
   npm run dev
   ```

5. **Lint & build:**
   ```bash
   npm run lint
   npm run build
   ```

---

## Project Structure

```text
src/
├── assets/          # Optimized local images (.webp, .avif, .jpg, .svg)
├── components/      # Shared UI (Navbar, Footer, PageHeader, BookingCalendar, WorldMap, OrbitRingStats)
├── context/         # Firebase Auth provider & context
├── data/            # Shared static blog posts
├── hooks/           # useAuth, useRole, useAxios, useAxiosSecure, useAnnouncements
├── layouts/         # RootLayout & DashboardLayout
├── pages/
│   ├── Blog/        # BlogDetails (/blogs/:id)
│   ├── Courts/      # CourtsPage (/courts)
│   ├── Dashboard/   # AdminRoute, MemberRoute, UserRoute, DashboardHome, common
│   ├── Home/        # Landing page sections
│   ├── Login/       # Split-card sign in (redirects to /dashboard)
│   ├── Register/    # Split-card registration
│   └── Support/     # Searchable FAQ & contact desk (/support)
├── routes/          # AppRoutes, PrivateRoute, AdminRoute, MemberRoute
└── utils/           # Currency (৳) and safe date formatters
```
