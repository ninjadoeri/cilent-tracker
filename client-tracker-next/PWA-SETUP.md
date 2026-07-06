# PWA + Push Notifications — Setup Guide

The app is now a full Progressive Web App with Firebase Cloud Messaging push
notifications and a Vercel Cron reminder engine. **No UI was changed** — only
additive components (install banner, in-app reminder popup).

## What was added

| Piece | File(s) |
|---|---|
| Web app manifest | `public/manifest.json` (theme `#2A62F6`, standalone, start at `/clients`) |
| App icons | `public/icons/icon-192.png`, `icon-512.png`, `apple-touch-icon.png` (also used as maskable) |
| iOS splash screen | `public/icons/apple-splash-1170x2532.png`, linked in `src/app/layout.tsx`; Android splash comes from the manifest (icon + background color) |
| Service worker | `public/sw.js` — offline caching + FCM background push + notification click → opens the client |
| SW registration + install prompt | `src/app/PwaRegister.tsx` (custom banner on Chrome/Edge/Android; "Add to Home Screen" hint on iOS Safari) |
| FCM browser lib | `src/lib/firebase.ts` |
| Permission request + foreground handling | `src/app/(app)/Notifications.tsx` — asks after login, shows in-app popup, plays a chime, refreshes the bell |
| Token registry API | `src/app/api/push/subscribe/route.ts` |
| Reminder cron | `src/app/api/cron/check-reminders/route.ts` + `vercel.json` (every minute) |
| DB migration | `supabase/schema-pwa.sql` (`push_tokens` table + `clients.last_notified_at`) |

## Setup steps

### 1. Supabase
Run `supabase/schema-pwa.sql` in the SQL editor (after the original `schema.sql`).

### 2. Firebase
1. Create a project at [console.firebase.google.com](https://console.firebase.google.com) (Analytics not needed).
2. **Add a Web app** (Project Settings → General → Your apps → `</>`). Copy the
   config values into:
   - `.env.local` / Vercel env vars (`NEXT_PUBLIC_FIREBASE_*`)
   - the `firebaseConfig` constant at the top of **`public/sw.js`**
     (service workers can't read env vars; these values are public-safe).
3. **Web Push certificate**: Project Settings → Cloud Messaging → Web Push
   certificates → Generate key pair → `NEXT_PUBLIC_FIREBASE_VAPID_KEY`.
4. **Service account** (for the cron sender): Project Settings → Service
   accounts → Generate new private key. From the JSON fill:
   - `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
   (keep the `\n` escapes in the private key, wrap it in quotes).

### 3. Vercel
1. Add every variable from `.env.example` in Project → Settings →
   Environment Variables (including `SUPABASE_SERVICE_ROLE_KEY`,
   `CRON_SECRET` — any random string — and `APP_TIMEZONE`).
2. `vercel.json` schedules `/api/cron/check-reminders` **every minute**.
   ⚠️ Per-minute cron requires a Vercel **Pro** plan; on Hobby, crons run at
   most once per day — change the schedule accordingly or trigger the URL
   from an external scheduler (e.g. cron-job.org) with the
   `Authorization: Bearer <CRON_SECRET>` header.
3. Deploy. Push requires HTTPS — Vercel domains qualify (localhost works too).

### 4. Timezone
Reminder times are stored as entered (no timezone). Set `APP_TIMEZONE` to the
IANA zone your team works in (e.g. `Asia/Kolkata`) so "10:30" fires at 10:30
local time.

## How reminders flow

1. Every minute the cron route wakes up, computes "today + current time" in
   `APP_TIMEZONE`, and finds clients with `reminder_on = true`,
   `followup_date = today`, `followup_time <= now`, not yet notified today.
2. For each, it sends a **data message** via FCM to all of that user's
   registered devices and stamps `clients.last_notified_at`.
3. **App closed / background**: `sw.js` shows a system notification.
   Tapping it opens `/clients?client=<id>` — the app auto-opens that
   client's detail panel.
4. **App open**: `Notifications.tsx` receives the message in the foreground,
   shows the in-app popup, plays a chime, and refreshes the data so the
   notification bell count updates. "Open client" jumps to the client.

## Install experience

- **Android / Windows / macOS (Chrome, Edge)**: the app fires
  `beforeinstallprompt`; a small install banner appears bottom-right (and the
  browser's own install icon works too).
- **iPhone / iPad (Safari)**: Apple exposes no install API — the banner shows
  "Tap Share → Add to Home Screen" instructions instead. Splash screen,
  standalone mode, and icon are configured. Note: iOS web push requires
  iOS 16.4+ **and only works after the app is added to the Home Screen**.

## Testing push locally

```bash
npm run dev
# sign in, grant notification permission
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/check-reminders
```

Set a client's follow-up to today with a time in the past and
`reminder_on = true` to get an immediate notification.
