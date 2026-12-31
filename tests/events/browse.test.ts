import { describe, it, expect } from "vitest";
import { browseEvents, readFilters } from "../../lib/events/browse";
import { demoEvents } from "../../lib/events/demo";
import { daysUntil, posterDate } from "../../lib/events/format";
import { canApply } from "../../lib/events/status";

const now = new Date("2027-01-06T10:00:00+08:00");
const events = demoEvents(now);
const names = (params: Record<string, string>) => browseEvents(events, readFilters(params), now).map((e) => e.name);

describe("browseEvents", () => {
  it("shows everything, soonest first, with no filters", () => {
    const starts = browseEvents(events, readFilters({}), now).map((e) => e.startAt.getTime());
    expect(starts).toHaveLength(events.length);
    expect(starts).toEqual([...starts].sort((a, b) => a - b));
  });
  it("searches names and places without needing ñ", () => {
    expect(names({ q: "LAS pinas" })).toEqual(["Free Table Flea"]);
    expect(names({ q: "zzz" })).toEqual([]);
  });
  it("combines filters", () => {
    expect(names({ type: "crafts", city: "Quezon City", fee: "500" })).toEqual(["Campus Makers Pop-up"]);
  });
  it("leaves out unknown fees when filtering by fee, and sorts them last", () => {
    expect(names({ fee: "3000" })).not.toContain("Art Lane Market");
    expect(names({ sort: "fee" }).at(0)).toBe("Free Table Flea");
    expect(names({ sort: "fee" }).at(-1)).toBe("Art Lane Market");
  });
  it("sorts by deadline with closed ones last", () => {
    expect(names({ sort: "deadline" }).at(0)).toBe("Ukay Finds Flea");
    expect(names({ open: "1" })).not.toContain("Kanto Collective Market");
  });
  it("ignores made-up filter values", () => {
    expect(names({ city: "Cebu", type: "x", when: "y", sort: "z", fee: "7" })).toHaveLength(events.length);
  });
});

describe("demo bazaars", () => {
  it("have different addresses and can mostly be applied to", () => {
    expect(new Set(events.map((e) => e.slug)).size).toBe(events.length);
    expect(events.filter((e) => canApply(e, now)).length).toBeGreaterThan(10);
  });
});

describe("dates", () => {
  it("counts days left in Manila", () => {
    expect(daysUntil(new Date("2027-01-06T23:59:00+08:00"), now)).toBe(0);
    expect(daysUntil(new Date("2027-01-07T00:30:00+08:00"), now)).toBe(1);
  });
  it("shows one day or a range", () => {
    const d = (s: string) => new Date(`${s}T12:00:00+08:00`);
    expect(posterDate({ startAt: d("2027-01-09"), endAt: d("2027-01-09") })).toEqual({ days: "9", month: "Jan", weekday: "Sat" });
    expect(posterDate({ startAt: d("2027-01-30"), endAt: d("2027-02-01") })).toEqual({ days: "30–1", month: "Jan–Feb", weekday: "Sat–Mon" });
  });
});
