import { NextResponse } from "next/server";
import { createClient as createServiceClient } from "@supabase/supabase-js";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";

export const dynamic = "force-dynamic";

/**
 * GET /api/cron/check-reminders
 * Runs every minute via Vercel Cron (see vercel.json). Finds reminders whose
 * scheduled date + time has arrived and pushes an FCM notification to every
 * device the owning user registered. Marks each client notified so the same
 * reminder never fires twice in a day (Daily/Weekly reminders re-fire on
 * their next scheduled date).
 *
 * Security: Vercel sends `Authorization: Bearer ${CRON_SECRET}` automatically
 * when the CRON_SECRET env var is set.
 */
export async function GET(request: Request) {
  const auth = request.headers.get("authorization");
  if (process.env.CRON_SECRET && auth !== "Bearer " + process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // "now" in the business timezone (reminder times are stored as local time)
  const tz = process.env.APP_TIMEZONE || "UTC";
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const today = get("year") + "-" + get("month") + "-" + get("day");
  const nowTime = (get("hour") === "24" ? "00" : get("hour")) + ":" + get("minute") + ":59";

  // Service-role client: the cron job reads across all users (RLS bypassed).
  const supabase = createServiceClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data: due, error } = await supabase
    .from("clients")
    .select("id, user_id, name, phone, status, followup_date, followup_time, last_notified_at")
    .eq("reminder_on", true)
    .eq("followup_date", today)
    .lte("followup_time", nowTime)
    .or("last_notified_at.is.null,last_notified_at.lt." + today + "T00:00:00Z");

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!due || due.length === 0) return NextResponse.json({ checked: today + " " + nowTime, sent: 0 });

  // Firebase Admin (service account from env)
  if (getApps().length === 0) {
    initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: (process.env.FIREBASE_PRIVATE_KEY || "").replace(/\\n/g, "\n"),
      }),
    });
  }
  const messaging = getMessaging();

  let sent = 0;
  const dead: string[] = [];

  for (const c of due) {
    const { data: tokens } = await supabase
      .from("push_tokens")
      .select("token")
      .eq("user_id", c.user_id);

    if (tokens && tokens.length > 0) {
      const title =
        c.status === "Payment Pending"
          ? "Payment follow-up — " + c.name
          : c.status === "New Lead"
            ? "First call — " + c.name
            : "Follow-up call — " + c.name;
      const body = "Scheduled for now · " + c.phone;

      const res = await messaging.sendEachForMulticast({
        tokens: tokens.map((t) => t.token),
        // data-only: the service worker builds the notification (works
        // consistently for both background and foreground handling)
        data: { title, body, clientId: c.id },
        webpush: {
          headers: { Urgency: "high", TTL: "3600" },
          fcmOptions: { link: "/clients?client=" + c.id },
        },
      });
      sent += res.successCount;
      res.responses.forEach((r, i) => {
        const code = r.error?.code || "";
        if (code.includes("registration-token-not-registered") || code.includes("invalid-argument")) {
          dead.push(tokens[i].token);
        }
      });
    }

    await supabase
      .from("clients")
      .update({ last_notified_at: now.toISOString() })
      .eq("id", c.id);
  }

  if (dead.length > 0) {
    await supabase.from("push_tokens").delete().in("token", dead);
  }

  return NextResponse.json({ checked: today + " " + nowTime, due: due.length, sent, prunedTokens: dead.length });
}
