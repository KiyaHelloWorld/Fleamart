import { describe, it, expect } from "vitest";
import { parseEventForm } from "../../lib/events/form";
import { postToForm, type PostDetails } from "../../lib/events/post";

const post: PostDetails = {
  isEvent: true, name: "Sunday Thrift Fair", organizer: "Thrift PH", type: "thrift", city: "Pasig", venue: "Kapitolyo",
  startDate: "2027-01-17", startTime: "10:00", endDate: "2027-01-17", endTime: "20:00", dailyHours: null,
  feeMin: 800, feeMax: null, applyDeadline: "2027-01-10", slotStatus: null, requirements: ["DTI permit", "Own rack"],
  applyUrl: "https://forms.gle/abc", thingsToCheck: [],
};
const extra = { link: "https://facebook.com/post/1", email: "admin@example.com", now: new Date("2026-12-31T00:00:00Z") };

describe("postToForm", () => {
  it("fills a form that's ready to save", () => {
    const { values, notes } = postToForm(post, extra);
    expect(notes).toEqual([]);
    expect(parseEventForm(values).ok).toBe(true);
    expect(values).toMatchObject({ startAt: "2027-01-17T10:00", feeMin: "800", feeMax: "", slotStatus: "open", socialUrl: extra.link });
  });

  it("leaves a missing time blank and says so", () => {
    const { values, notes } = postToForm({ ...post, startTime: null }, extra);
    expect(values.startAt).toBe("");
    expect(notes[0]).toContain("2027-01-17");
  });

  it("drops bad links, dates and times", () => {
    const { values, notes } = postToForm({ ...post, applyUrl: "javascript:alert(1)", applyDeadline: "next week", endTime: "25:00" }, extra);
    expect(values).toMatchObject({ applyUrl: "", applyDeadline: "", endAt: "" });
    expect(notes.join()).toContain("Check the application link");
  });

  it("warns about past events and missing cities", () => {
    const { notes } = postToForm({ ...post, startDate: "2025-01-17", endDate: "2025-01-17", city: null }, extra);
    expect(notes).toHaveLength(2);
  });
});
