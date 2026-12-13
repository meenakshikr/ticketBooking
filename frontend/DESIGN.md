# GetNGo Frontend — Design Spec (dark theme)

Updated to the "ultra-modern dark" design (Deep Midnight Obsidian background, dark glass cards, electric violet accents).

## Design tokens (Tailwind v4 arbitrary values)

- Page background: `bg-[#09090E]` (set on body via `src/index.css`).
- Cards / containers: `bg-[#12121A]`, `border border-[#1E1E2A]`, `rounded-xl`.
- Primary button: `bg-[#7C3AED] text-white hover:bg-[#8B5CF6] shadow-[0_0_15px_rgba(124,58,237,0.25)]`.
- Outline button: `border border-[#7C3AED]/50 text-[#A78BFA] hover:bg-[#7C3AED]/10`.
- Badge Confirmed/Available: `bg-[#10B981]/10 text-[#34D399] border border-[#10B981]/20`.
- Badge Cancelled/Past: `bg-zinc-800/50 text-zinc-400 border border-zinc-700/40`.
- Badge Started/Upcoming: `bg-[#8B5CF6]/10 text-[#C084FC] border border-[#8B5CF6]/20`.
- Typography: headings `text-white font-bold tracking-tight`; body `text-zinc-300`; secondary labels `text-zinc-400`.

## Shared components

- `src/index.css` must be imported in `main.tsx` (it was missing — fixed).
- Button (`src/components/ui/button.tsx`): variants primary (violet), outline (violet outline), danger, ghost; sizes sm/md/lg; rounded-xl.
- Card: `bg-[#12121A] border border-[#1E1E2A] rounded-xl`.
- Input: dark container `bg-[#09090E]`, `border-[#1E1E2A]`, `rounded-lg`.
- Navbar (`src/components/layout/Navbar.tsx`): `h-16 flex items-center justify-between px-6 bg-[#09090E]/90 backdrop-blur-md border-b border-[#1E1E2A] sticky top-0 z-50`.
  - Left: logo "Get" (white) + "NGo" (#7C3AED) + " ✦"; links "Explore", "Venues"; location pill `[📍 Mumbai ▾]`.
  - Center: search pill with magnifying glass, placeholder "Search events, artists, venues...".
  - Right: unauthenticated "Login" (text link) + "Register" (outline pill). Authenticated: admin badge, "My Bookings" (outline with ticket icon), user avatar (initials + name), "Sign out" (text link).

## Pages

### Events list (`/events`)
- Header: "Discover Events" (`text-3xl font-bold text-white tracking-tight`) + subtitle "Live experiences, concerts, sports, and theatre near you" (`text-zinc-400 text-sm`).
- Category chips: [All Events] (active violet), [🎵 Concert], [🎤 Conference], [⚽ Sports], [🎭 Theatre].
- Filter row container: `grid grid-cols-1 md:grid-cols-6 gap-3 p-4 bg-[#12121A] rounded-xl border border-[#1E1E2A]`; buttons Search (violet), Clear (outline).
- Event cards: rounded-xl dark card; 16:9 thumbnail placeholder (gradient, event emoji); category overlay badge; title (line-clamp-1); venue/date (text-zinc-400 text-xs); price tag (text-[#A78BFA] font-bold text-lg); status badge (mint for seats available, gray for sold out); "Book 1" primary button; "Sign in to book" hint when unauthenticated.
- Pagination: "< Prev", "Page X", "Next >".

### Event detail (`/events/:id`)
- "← Back to events" (outline pill).
- Hero banner (dark gradient, rounded-xl) with tag `CONCERT • 3.5 hrs`, title `text-4xl font-extrabold`, subtitle venue • All Ages welcome.
- Two-column grid (`lg:grid-cols-3`): left card (Event Details: venue, date, seats, price, perks chips [Instant Booking], [E-Ticket Entry], [Food Stalls]); right card (Select Tickets: stepper [-] count [+], summary "N Tickets × ₹X", total ₹Y, "Book Tickets →" violet CTA; "Sign in to book" hint when unauthenticated).

### My Bookings (`/bookings`)
- Header: "My Bookings" + description "Your ticket history & active reservations"; Refresh (outline, refresh icon).
- Booking cards: `bg-[#12121A] border border-[#1E1E2A] rounded-xl p-5`; title "Event {id}…"; details "{N} tickets · booked {date}"; status pill (● Confirmed mint / ● Cancelled gray); total `text-white font-bold text-xl`; "Cancel Booking" (outline); "Cancelling…" + "Never mind" while pending.

### Admin — Events (`/admin`)
- Header "Admin — Events Control" + stats row (34 Events, 1,240 Booked, ₹4.8L Total Revenue).
- Create New Event form (Code, Name, Venue, Category, Date & time, Price, Seats; "+ Create Event" violet).
- Event rows: name (+ Started badge if past), venue/date, "₹X • N seats"; "Add seats" input + Add (primary), View (outline), Delete (outline).

### Auth cards (`/login`, `/register`)
- Centered on #09090E; card `max-w-md w-full bg-[#12121A] border border-[#1E1E2A] p-8 rounded-2xl`.
- Login: "Welcome back" / "Sign in to GetNGo"; fields Email address, Password; button "Sign in" (violet). Footer: "Don't have an account? Create one".
- Register: "Create account" / "Join to start booking events"; fields Full name, Email address, Password (min 8 characters); button "Create account" (violet). Footer: "Already have an account? Sign in".
