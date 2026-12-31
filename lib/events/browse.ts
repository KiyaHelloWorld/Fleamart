import { CITIES, isEventType } from "./options";
import { canApply, liveBucket } from "./status";
import type { FleaEvent } from "./types";

export const WHEN_LABELS = { week: "This week", month: "Next 30 days" };
export const SORT_LABELS = { date: "Soonest first", deadline: "Apply deadline", fee: "Lowest fee" };
export const FEE_LIMITS = [500, 1000, 2000, 3000];

// The filters exactly as they appear in the web address. "" means not set.
export const FILTER_NAMES = ["q", "city", "type", "fee", "when", "open", "sort"] as const;
export type Filters = Record<(typeof FILTER_NAMES)[number], string>;

export function readFilters(params: Record<string, string | string[] | undefined>): Filters {
  const get = (k: string) => (typeof params[k] === "string" ? params[k].trim() : "");
  const oneOf = (v: string, allowed: readonly string[]) => (allowed.includes(v) ? v : "");
  return {
    q: get("q").slice(0, 80),
    city: oneOf(get("city"), CITIES),
    type: isEventType(get("type")) ? get("type") : "",
    fee: oneOf(get("fee"), FEE_LIMITS.map(String)),
    when: oneOf(get("when"), Object.keys(WHEN_LABELS)),
    open: get("open") === "1" ? "1" : "",
    sort: oneOf(get("sort"), ["deadline", "fee"]),
  };
}

export const hasFilters = (f: Filters) => FILTER_NAMES.some((k) => k !== "sort" && f[k] !== "");

// "las pinas" should find "Las Piñas"
const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function browseEvents(events: FleaEvent[], f: Filters, now: Date): FleaEvent[] {
  const words = plain(f.q).split(/\s+/).filter(Boolean);
  const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const found = events.filter((e) => {
    const text = plain(`${e.name} ${e.organizer} ${e.venue} ${e.city}`);
    return words.every((w) => text.includes(w))
      && (!f.city || e.city === f.city)
      && (!f.type || e.type === f.type)
      && (!f.fee || lowestFee(e) <= Number(f.fee))
      && (f.when !== "week" || ["now", "weekend"].includes(liveBucket(e, now)))
      && (f.when !== "month" || e.startAt <= in30Days)
      && (!f.open || canApply(e, now));
  });

  const byDate = (a: FleaEvent, b: FleaEvent) => a.startAt.getTime() - b.startAt.getTime();
  // Bazaars you can't apply to anymore, or with no deadline, go last
  const deadline = (e: FleaEvent) => (canApply(e, now) && e.applyDeadline ? e.applyDeadline.getTime() : Number.MAX_SAFE_INTEGER);
  if (f.sort === "deadline") return found.sort((a, b) => deadline(a) - deadline(b) || byDate(a, b));
  if (f.sort === "fee") return found.sort((a, b) => compare(lowestFee(a), lowestFee(b)) || byDate(a, b));
  return found.sort(byDate);
}

// A bazaar that only says "up to ₱2,000" counts as ₱2,000. No fee listed counts as unknown.
const lowestFee = (e: FleaEvent) => e.feeMin ?? e.feeMax ?? Infinity;
const compare = (a: number, b: number) => (a === b ? 0 : a < b ? -1 : 1);
