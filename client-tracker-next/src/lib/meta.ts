import type { CSSProperties } from "react";
import type { Client, ClientStatus } from "./types";

/**
 * Convert a CSS declaration string into a React style object.
 * Lets the UI keep the exact pixel values from the original design verbatim.
 */
export function s(css: string): CSSProperties {
  const o: Record<string, string> = {};
  for (const decl of css.split(";")) {
    const i = decl.indexOf(":");
    if (i < 0) continue;
    const k = decl.slice(0, i).trim();
    const v = decl.slice(i + 1).trim();
    if (!k || !v) continue;
    o[k.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())] = v;
  }
  return o as CSSProperties;
}

export const STATUS_META: Record<ClientStatus, { bg: string; fg: string; bar: string }> = {
  "New Lead": { bg: "#EEF2FF", fg: "#4338CA", bar: "#6172F3" },
  Interested: { bg: "#ECFDF3", fg: "#067647", bar: "#17B26A" },
  Contacted: { bg: "#EFF6FF", fg: "#1D4ED8", bar: "#3B82F6" },
  "Follow-up Pending": { bg: "#FFF6E6", fg: "#B54708", bar: "#F79009" },
  "Waiting for Response": { bg: "#FDF2FA", fg: "#C11574", bar: "#EE46BC" },
  "Product Explained": { bg: "#F0F9FF", fg: "#026AA2", bar: "#0BA5EC" },
  "Payment Pending": { bg: "#FEF0EF", fg: "#B42318", bar: "#F04438" },
  Completed: { bg: "#E6FBF6", fg: "#0E9384", bar: "#15B79E" },
  "Not Interested": { bg: "#F2F4F7", fg: "#475467", bar: "#98A2B3" },
};

export const ALL_STATUSES = Object.keys(STATUS_META) as ClientStatus[];

export const IN_PROGRESS: ClientStatus[] = [
  "Contacted",
  "Follow-up Pending",
  "Waiting for Response",
  "Product Explained",
  "Payment Pending",
];

const AVATAR_COLORS = [
  "#7A5AF8", "#2A62F6", "#DD6B20", "#0E9384",
  "#C11574", "#4338CA", "#B54708", "#067647",
];

export function avatarColor(name: string): string {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

export function initials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

// ---------------------------------------------------------------------
// Dates. The UI works in "day offsets" from today (negative = overdue).
// ---------------------------------------------------------------------
const DAY = 86400000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function todayStart(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Day offset of an ISO date ('YYYY-MM-DD') from today; null when absent. */
export function dayOff(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const d = new Date(iso + "T00:00:00");
  return Math.round((d.getTime() - todayStart().getTime()) / DAY);
}

export function fmtOff(off: number | null): string {
  if (off === null || off === undefined) return "—";
  const d = new Date(todayStart().getTime() + off * DAY);
  return (
    String(d.getDate()).padStart(2, "0") + " " + MONTHS[d.getMonth()] + " " + d.getFullYear()
  );
}

export function relOff(off: number | null): string {
  if (off === null || off === undefined) return "—";
  if (off === 0) return "Today";
  if (off === 1) return "Tomorrow";
  if (off === -1) return "Yesterday";
  return fmtOff(off);
}

/** Relative label for a timestamp (used for notes / activity dates). */
export function relDate(ts: string): string {
  return relOff(dayOff(ts.slice(0, 10)));
}

/** '14:30:00' or '14:30' -> '2:30 PM' */
export function fmtTime(t: string | null): string {
  if (!t) return "";
  const h = parseInt(t.slice(0, 2), 10);
  const m = t.slice(3, 5);
  return (h % 12 || 12) + ":" + m + " " + (h >= 12 ? "PM" : "AM");
}

/** timestamp -> '10:30 AM' */
export function fmtTimestampTime(ts: string): string {
  const d = new Date(ts);
  const h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, "0");
  return (h % 12 || 12) + ":" + m + " " + (h >= 12 ? "PM" : "AM");
}

/** ISO date string for today + n days */
export function isoPlus(base: string | null, days: number): string {
  const start = base ? new Date(base + "T00:00:00") : todayStart();
  const d = new Date(start.getTime() + days * DAY);
  return d.toISOString().slice(0, 10);
}

export function todayIso(): string {
  const d = todayStart();
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}

export function fuOff(c: Client): number | null {
  return dayOff(c.followup_date);
}

export function matchesCard(c: Client, card: string | null): boolean {
  if (!card || card === "total") return true;
  const off = fuOff(c);
  if (card === "needFU")
    return (
      (off !== null && off <= 0 && c.status !== "Completed" && c.status !== "Not Interested") ||
      c.status === "Follow-up Pending"
    );
  if (card === "today") return off === 0;
  if (card === "interested") return c.status === "Interested";
  if (card === "inProgress") return IN_PROGRESS.includes(c.status);
  if (card === "completed") return c.status === "Completed";
  return true;
}
