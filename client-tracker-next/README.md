# Client Tracker — Full-Stack Next.js App

Production-ready port of the Client Tracker design to **Next.js 15 + TypeScript + Tailwind CSS + Supabase (Database + Auth)**, ready for **Vercel** deployment.

**Now also a PWA** — installable on Android, iOS, Windows and macOS, with Firebase Cloud Messaging push reminders driven by Vercel Cron. See **[PWA-SETUP.md](./PWA-SETUP.md)** for the Firebase/cron setup.

The UI is a 1:1 port of the original design — every pixel value, color, layout, and interaction is preserved. All client data, follow-ups, reminders, notes, and activity history live in Supabase (no local state persistence).

---

## 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run `supabase/schema.sql`, then `supabase/schema-pwa.sql`. This creates:
   - `products` — product catalog (seeded with the 5 demo products)
   - `clients` — client records (status, follow-up date/time, reminder settings, staff, extra phone numbers)
   - `client_products` — products each client is interested in
   - `notes` — conversation notes
   - `activities` — activity timeline
   - `user_settings` — profile + notification toggles
   - Row Level Security on everything: each user only sees their own clients.
3. *(Optional)* Load demo data: sign up in the app first, copy your user's UUID from **Authentication → Users**, paste it into `supabase/seed-demo.sql`, and run it.
4. **Authentication → Providers → Email**: enabled by default. For fastest testing, turn OFF "Confirm email" (otherwise sign-ups must confirm via email before signing in).

## 2. Run locally

```bash
cp .env.example .env.local   # fill in your Supabase URL + anon key
npm install
npm run dev
```

Open http://localhost:3000 — you'll be redirected to `/login`. Sign up, then start adding clients.

## 3. Deploy to Vercel

1. Push this folder to a GitHub repo.
2. In [vercel.com](https://vercel.com) → **New Project** → import the repo (framework auto-detects Next.js).
3. Add the environment variables from `.env.example` (Supabase + Firebase + `CRON_SECRET` + `APP_TIMEZONE`).
4. Deploy. Done — middleware handles auth session refresh on the edge.

---

## Architecture

```
src/
  middleware.ts               Auth guard — redirects signed-out users to /login,
                              refreshes Supabase sessions, 401s unauthenticated API calls
  lib/
    supabase/client.ts        Browser Supabase client
    supabase/server.ts        Server Supabase client (cookies-based, Next 15 async)
    types.ts                  Domain types mirroring the SQL schema
    meta.ts                   Status colors, avatar colors, date helpers, css helper
  app/
    login/page.tsx            Email/password sign in + sign up
    api/
      clients/route.ts        GET (list w/ children), POST (create + product + note + activity)
      clients/[id]/route.ts   GET, PATCH (partial update + optional activity log), DELETE
      clients/[id]/notes/     POST note
      clients/[id]/products/  POST product interest
      products/route.ts       GET catalog
      settings/route.ts       GET/PATCH user settings
    (app)/
      store.tsx               Client-side store: fetches from the API routes,
                              optimistic updates, add/edit form, toasts
      Shell.tsx               Sidebar + top nav + Today's Summary + sign out
      ClientDetailPanel.tsx   Slide-in client panel (status, products, follow-up,
                              notes, activity timeline, reminders, extra phones)
      ClientFormModal.tsx     Add / Edit client modal
      clients/  dashboard/  products/  follow-ups/  reminders/  reports/  settings/
```

### Notes on behavior

- **Auth**: Supabase email/password. Every route (pages and `/api/*`) is protected by `middleware.ts`; database access is additionally locked down with RLS, so even a leaked anon key can't read another user's clients.
- **Data flow**: pages read from a shared client-side store that loads once from `/api/clients` + `/api/products`, then applies optimistic updates and reconciles with the server response of each mutation.
- **Activity log**: mutations pass an optional `activity` object to `PATCH /api/clients/[id]`, which the server appends to the timeline — so the history is written server-side, consistently.
- **Charts** (Dashboard/Reports): computed live from your real data (statuses, product interests, activity timestamps) instead of the static demo numbers in the prototype.
- **CSV export**: generated client-side from the currently filtered list, same columns as the design.
- **Styling**: Tailwind is configured; the pixel-exact styles from the design are applied verbatim via a tiny `s()` css-string helper so nothing drifts visually, with Tailwind `hover:` utilities for interactive states.
