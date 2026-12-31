import { describe, it, expect } from "vitest";
import { makeSlug, parseEventForm, toRow, type FormValues } from "../../lib/events/form";
import { formatFee, formatWhen, toManilaDate, toManilaInput } from "../../lib/events/format";

const good: FormValues = {
  name: "Poblacion Night Market", organizer: "Ana", type: "seasonal_event", city: "Makati", venue: "Plaza",
  startAt: "2027-01-09T10:00", endAt: "2027-01-10T20:00", feeMin: "800", feeMax: "1500",
  applyDeadline: "2027-01-05", slotStatus: "open", requirements: "DTI permit\n\n Own table ",
  applyUrl: "https://forms.gle/x", contactEmail: "ana@example.com",
};
const errorsFor = (change: FormValues) => {
  const r = parseEventForm({ ...good, ...change });
  return r.ok ? {} : r.errors;
};

describe("parseEventForm", () => {
  it("reads times as Manila time and cleans up the rest", () => {
    const r = parseEventForm(good);
    if (!r.ok) throw new Error(JSON.stringify(r.errors));
    expect(toRow(r.data)).toMatchObject({
      start_at: "2027-01-09T02:00:00.000Z",
      apply_deadline: "2027-01-05T15:59:59.000Z",
      requirements: ["DTI permit", "Own table"],
      fee_min: 800, social_url: null, daily_hours: null,
    });
  });

  it("asks for every required field when empty", () => {
    const r = parseEventForm({});
    expect(r.ok ? [] : Object.keys(r.errors).sort()).toEqual(
      ["city", "contactEmail", "endAt", "name", "organizer", "slotStatus", "startAt", "type", "venue"]
    );
  });

  it("rejects links that aren't https", () => {
    expect(errorsFor({ applyUrl: "javascript:alert(1)" })).toHaveProperty("applyUrl");
    expect(errorsFor({ socialUrl: "http://fb.com/x" })).toHaveProperty("socialUrl");
  });

  it("rejects dates and fees that don't make sense", () => {
    expect(errorsFor({ endAt: "2027-01-09T09:00" })).toHaveProperty("endAt");
    expect(errorsFor({ startAt: "2027-02-31T09:00" })).toHaveProperty("startAt");
    expect(errorsFor({ feeMax: "500" })).toHaveProperty("feeMax");
    expect(errorsFor({ feeMin: "-1" })).toHaveProperty("feeMin");
    expect(errorsFor({ applyDeadline: "2027-02-01" })).toHaveProperty("applyDeadline");
  });
});

describe("helpers", () => {
  it("makes safe, unique slugs", () => {
    expect(makeSlug("Parañaque Fair & Food!")).toMatch(/^paranaque-fair-food-[0-9a-f]{6}$/);
    expect(makeSlug("🎉")).toMatch(/^event-/);
    expect(makeSlug("A")).not.toBe(makeSlug("A"));
  });

  it("shows fees in words", () => {
    expect(formatFee({ feeMin: null, feeMax: null })).toBe("Ask organizer");
    expect(formatFee({ feeMin: 0, feeMax: null })).toBe("Free");
    expect(formatFee({ feeMin: 800, feeMax: 1500 })).toBe("₱800 to ₱1,500");
  });

  it("shows and refills dates in Manila time", () => {
    const d = new Date("2027-01-08T17:00:00Z"); // 1 AM Jan 9 in Manila
    expect(toManilaInput(d)).toBe("2027-01-09T01:00");
    expect(toManilaDate(d)).toBe("2027-01-09");
    expect(formatWhen({ startAt: d, endAt: d })).toContain("Jan 9");
  });
});
