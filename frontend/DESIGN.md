# GetNGo Frontend — Design Spec

Reference for designing all pages, layouts, and buttons. Based on the current
React + Vite + Tailwind CSS v4 implementation (src/pages, src/components).

## Design tokens (in use)

| Token | Value / usage |
|---|---|
| Primary button | indigo-600 (`bg-indigo-600`), hover indigo-700, white text |
| Outline button | border-input, bg-background, hover bg-accent |
| Danger button | destructive red background |
| Status badges | confirmed → green (bg-green-100/text-green-700); cancelled → gray (bg-slate-100/text-slate-500); "Started" → amber (bg-amber-100/text-amber-800) |
| Prices | `₹{price}` where price is in the smallest currency unit (displayed as `₹X.XX`) |
| Page heading | `text-3xl font-bold` |
| Cards | white, rounded-md, border, subtle shadow |
| Max content width | `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` (pages add their own max-w) |
| Full-screen loaders | centered text ("Loading…", "Loading events…", etc.) |

## Shared components

### Button (`src/components/ui/button.tsx`)
Variants: `primary` (indigo, default), `outline`, `danger` (destructive red), `ghost`.
Sizes: `sm` (h-9 px-3), `md` (h-10 px-4 py-2, default), `lg` (h-11 px-8).
Common props: `disabled:opacity-50 disabled:pointer-events-none`.

### Navbar (shown on every page)
- Brand link "Get**NGo**" → `/events`.
- Not logged in: "Login" (text link) and "Register" (outline button).
- Logged in: user name shown; "Admin" (outline, only if user is admin) → `/admin`; "My Bookings" (outline) → `/bookings`; "Sign out" button.
- Public pages: `/events` (list) and `/events/:id` (detail) are readable without login.
- Protected pages: `/bookings` and `/admin` require auth (empty main area while auth state is loading; unauthenticated users see an empty main area, no redirect in current code).

### Loading / empty states (full-screen, centered)
- "Loading…" / "Loading events…" / "Loading bookings…" / "Loading event…"
- Events page empty: centered "No events found."
- Bookings empty: centered ticket icon + "You have no bookings yet."

---

## Pages

### 1. Login (`/login`)
- Centered card (`max-w-md`), bg slate-50 page.
- Card header: heading "Welcome back", description "Sign in to your account".
- Form fields: **Email address** (input), **Password** (input).
- Button: "Sign in" (primary, `w-full`).
- Card footer: "Don't have an account? Create one" (link to `/register`).

### 2. Register (`/register`)
- Centered card (`max-w-md`), bg slate-50 page.
- Card header: heading "Create account", description "Join to start booking events".
- Form fields: **Full name**, **Email address**, **Password** ("min 8 characters").
- Button: "Create account" (primary, `w-full`).
- Card footer: "Already have an account? Sign in" (link to `/login`).

### 3. Events list (`/events`) — logged-in only
- Header: "Events" (h1) + subtitle "Browse upcoming events and book tickets"; right side shows an "Admin" link if the user is admin.
- Filter card: form with fields:
  - "Search name or venue" (text input)
  - "Category" (select: All, Concert, Conference, Sports, Theatre)
  - "From" (datetime-local), "To" (datetime-local), "Min price" (number), "Max price" (number)
  - Buttons: "Search" (primary), "Clear" (outline).
- Results: responsive grid (1 col → 4 cols) of event cards. Each card: event name (CardTitle), "venue · Category" (category capitalized), date string, "₹X.XX" (price per ticket), "N seats left", and a "Book 1" button (primary, disabled if `seatsAvailable < 1` or event past → shows "Sold out" or "Started"). For unauthenticated visitors the "Book 1" button is disabled with the hint "Sign in to book" (booking requires a user id).
- Pagination (below grid): "Prev" (outline, disabled on page 1), "Page X", "Next" (outline, disabled when fewer than limit events). Shown only if more pages.
- Clicking a card navigates to `/events/:id`.

### 4. Event detail (`/events/:id`) — logged-in only
- Top row: "Back to events" (outline, with arrow icon), then event name (h1).
- Two-column grid (1 col → 2 cols):
  - Left card: event name (CardTitle); rows with icons: MapPin venue, Calendar date, Ticket seats available; price per ticket "₹X.XX per ticket".
  - Right card "Book tickets": 
    - "Tickets" label + stepper: [−] [count] [+] (outline buttons, disabled at min 1 / max seats).
    - "Total" label + total "₹X.XX".
    - Button: "Book now" (primary, `w-full`); label becomes "Booking…" while pending; disabled when sold out, event past, or tickets invalid.
    - For unauthenticated visitors the "Book now" button is disabled with the hint "Sign in to book" (booking requires a user id).

### 5. My Bookings (`/bookings`) — logged-in only
- Header: "My Bookings" (h1) + "Refresh" button (outline, with RefreshCw icon).
- Booking cards (list, 1 column): 
  - Left: "Event {id…}" (h3), "{N} ticket(s) · booked {date}".
  - Right: status badge (confirmed=green, cancelled=gray), total "₹X.XX", and a "Cancel" button (outline). While a booking is being cancelled it shows "Cancelling…" instead of "Cancel"; a "Never mind" button (outline, size sm) appears to abort the pending cancel.

### 6. Admin — Events (`/admin`) — admin only
- Header: "Admin — Events" (h1) + "Refresh" button (outline, RefreshCw icon).
- Create event card: form grid (1 col → 4 cols) with fields: "Code", "Name", "Venue", "Category" (select: Concert, Conference, Sports, Theatre), "Date & time" (datetime-local), "Price (smallest currency unit)", "Seats"; submit button "Create event" (primary, spans full width) — label "Creating…" while pending.
- Event list (cards, 1 column): 
  - Name (h3) + optional "Started" badge (amber) if past.
  - "{venue} · {category}", date string, "₹X.XX · N seats".
  - Per event: "Add seats" input (number) + "Add" button (primary, disabled while pending), "View" button (outline, navigates to `/events/:id`), "Delete" button (outline).

## Navigation summary (all pages)
- Unauthenticated: brand, Login (text), Register (outline button).
- Authenticated: brand, Admin (outline, admin only), My Bookings (outline), Sign out (button), user name.

## Common action buttons recap
| Button | Where | Variant / size | Notes |
|---|---|---|---|
| Sign in | Login | primary, full width | |
| Create account | Register | primary, full width | |
| Search | Events filter form | primary | |
| Clear | Events filter form | outline | resets filters |
| Book 1 | Event card (list) | primary | disabled if sold out / past |
| Prev / Next | Events pagination | outline | prev disabled on page 1 |
| Back to events | Event detail | outline | with ArrowLeft icon |
| Book now | Event detail booking card | primary, full width | shows "Booking…" while pending |
| Refresh | Bookings, Admin | outline | with RefreshCw icon |
| Cancel | Booking card | outline | switches to "Cancelling…" while pending; "Never mind" (outline, sm) to abort |
| Add | Admin add-seats row | primary | disabled while pending |
| Create event | Admin form | primary, full width | "Creating…" while pending |
| View | Admin event row | outline | navigates to event detail |
| Delete | Admin event row | outline | triggers delete mutation |
| Sign out | Navbar | default button | calls logout, navigates to /login |
