import { describe, it, expect } from "vitest";
import { TZDate } from "@date-fns/tz";
import { liveBucket, canApply } from "../../lib/events/status";

// Helper: make a Manila-time date. Month is 1–12 here to keep it readable.
const manila = (y: number, mo: number, d: number, h = 0, mi = 0) =>
  new TZDate(y, mo - 1, d, h, mi, "Asia/Manila");

describe("liveBucket", () => {
  const wed10am = manila(2026, 12, 23, 10);

  it("is 'now' while the event is running", () => {
    expect(liveBucket({ startAt: manila(2026, 12, 23, 9), endAt: manila(2026, 12, 23, 21) }, wed10am)).toBe("now");
  });

  it("is 'weekend' for a Saturday event seen on Wednesday", () => {
    expect(liveBucket({ startAt: manila(2026, 12, 26, 10), endAt: manila(2026, 12, 26, 20) }, wed10am)).toBe("weekend");
  });

  it("is 'upcoming' for next Monday", () => {
    expect(liveBucket({ startAt: manila(2026, 12, 28, 10), endAt: manila(2026, 12, 28, 20) }, wed10am)).toBe("upcoming");
  });

  it("is still 'now' at 10:30 PM Sunday Manila for an event ending 11 PM", () => {
    expect(liveBucket({ startAt: manila(2026, 12, 27, 10), endAt: manila(2026, 12, 27, 23) }, manila(2026, 12, 27, 22, 30))).toBe("now");
  });

  it("is 'ended' after the end time", () => {
    expect(liveBucket({ startAt: manila(2026, 12, 20, 10), endAt: manila(2026, 12, 22, 20) }, wed10am)).toBe("ended");
  });
});

describe("canApply", () => {
  const now = manila(2026, 12, 23, 10);
  const endAt = manila(2027, 1, 10);

  it("is false after the deadline", () => {
    expect(canApply({ applyDeadline: manila(2026, 12, 22), slotStatus: "open", endAt }, now)).toBe(false);
  });

  it("is false when slots are closed", () => {
    expect(canApply({ applyDeadline: null, slotStatus: "closed", endAt }, now)).toBe(false);
  });

  it("is true when almost full but before the deadline", () => {
    expect(canApply({ applyDeadline: manila(2026, 12, 30), slotStatus: "almost_full", endAt }, now)).toBe(true);
  });
});