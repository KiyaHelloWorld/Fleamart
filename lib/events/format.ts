import type { FleaEvent } from "./types";

// Everything on screen is in Manila time, wherever the server runs.
const TZ = "Asia/Manila";
const day = new Intl.DateTimeFormat("en-PH", { timeZone: TZ, weekday: "short", month: "short", day: "numeric" });
const time = new Intl.DateTimeFormat("en-PH", { timeZone: TZ, hour: "numeric", minute: "2-digit" });
const peso = (n: number) => `₱${n.toLocaleString("en-PH")}`;

export const formatDay = (d: Date) => day.format(d);

export function formatWhen(e: Pick<FleaEvent, "startAt" | "endAt">): string {
  const start = day.format(e.startAt);
  const end = day.format(e.endAt);
  if (start === end) return `${start}, ${time.format(e.startAt)} to ${time.format(e.endAt)}`;
  return `${start} to ${end}`;
}

export function formatFee(e: Pick<FleaEvent, "feeMin" | "feeMax">): string {
  const { feeMin, feeMax } = e;
  if (feeMin === null && feeMax === null) return "Ask organizer";
  if (feeMin === null) return `Up to ${peso(feeMax!)}`;
  if (feeMax === null || feeMax === feeMin) return feeMin === 0 ? "Free" : peso(feeMin);
  return `${peso(feeMin)} to ${peso(feeMax)}`;
}

// "9", "Jan", "Sat" for one day. "9–11", "Jan", "Sat–Mon" for more.
export function posterDate(e: Pick<FleaEvent, "startAt" | "endAt">) {
  const part = (d: Date, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-PH", { timeZone: TZ, ...options }).format(d);
  const range = (options: Intl.DateTimeFormatOptions) => {
    const [a, b] = [part(e.startAt, options), part(e.endAt, options)];
    return a === b ? a : `${a}–${b}`;
  };
  return { days: range({ day: "numeric" }), month: range({ month: "short" }), weekday: range({ weekday: "short" }) };
}

// Calendar days in Manila, so a deadline tonight is 0
export function daysUntil(d: Date, now: Date): number {
  return Math.round((Date.parse(toManilaDate(d)) - Date.parse(toManilaDate(now))) / (24 * 60 * 60 * 1000));
}

// For filling form fields: "2026-12-26T10:00" and "2026-12-26"
export function toManilaInput(d: Date): string {
  return new Date(d.getTime() + 8 * 60 * 60 * 1000).toISOString().slice(0, 16);
}
export const toManilaDate = (d: Date) => toManilaInput(d).slice(0, 10);
