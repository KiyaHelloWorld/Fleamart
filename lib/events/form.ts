import { z } from "zod";
import { CITIES } from "./options";

export const FIELDS = [
  "name", "organizer", "type", "city", "venue", "startAt", "endAt", "dailyHours",
  "feeMin", "feeMax", "applyDeadline", "slotStatus", "requirements",
  "applyUrl", "socialUrl", "contactEmail",
] as const;
export type Field = (typeof FIELDS)[number];
export type FormValues = Partial<Record<Field, string>>;
export type FormErrors = Partial<Record<Field, string>>;

const required = (message: string, max = 120) =>
  z.string().trim().min(1, message).max(max, `Keep this under ${max} characters.`);

const optionalText = z.string().trim().max(120, "Keep this under 120 characters.")
  .transform((v) => v || null);

// Only https links, so nobody can submit a javascript: link
const link = z.string().trim().max(500, "That link is too long.")
  .refine((v) => v === "" || (v.startsWith("https://") && URL.canParse(v)), "The link must start with https://")
  .transform((v) => v || null);

const fee = z.string().trim()
  .refine((v) => v === "" || (/^\d+$/.test(v) && Number(v) <= 1_000_000), "Use a whole number, like 800.")
  .transform((v) => (v === "" ? null : Number(v)));

// The Philippines is always UTC+8, so form times are read as Manila time.
const isRealDate = (v: string) => {
  const d = new Date(`${v}Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
};
const dateTime = (message: string) =>
  z.string()
    .refine((v) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v) && isRealDate(`${v}:00`), message)
    .transform((v) => new Date(`${v}:00+08:00`));

// A deadline lasts until the end of that day.
const deadline = z.string()
  .refine((v) => v === "" || (/^\d{4}-\d{2}-\d{2}$/.test(v) && isRealDate(`${v}T00:00:00`)), "Pick a valid date.")
  .transform((v) => (v ? new Date(`${v}T23:59:59+08:00`) : null));

const schema = z.object({
  name: required("Enter the event name."),
  organizer: required("Enter the organizer."),
  type: z.enum(["food", "crafts", "thrift", "seasonal_event", "mixed"], "Pick a type."),
  city: z.enum(CITIES, "Pick a city."),
  venue: required("Enter the venue."),
  startAt: dateTime("Pick when it starts."),
  endAt: dateTime("Pick when it ends."),
  dailyHours: optionalText,
  feeMin: fee,
  feeMax: fee,
  applyDeadline: deadline,
  slotStatus: z.enum(["open", "almost_full", "closed"], "Pick a slot status."),
  requirements: z.string().max(3000, "Keep this under 3,000 characters.")
    .transform((v) => v.split("\n").map((l) => l.trim()).filter(Boolean)),
  applyUrl: link,
  socialUrl: link,
  contactEmail: z.string().trim().toLowerCase().max(200).pipe(z.email("Enter a valid email.")),
});

export function readForm(formData: FormData): FormValues {
  return Object.fromEntries(FIELDS.map((f) => [f, String(formData.get(f) ?? "")]));
}

type Parsed = z.output<typeof schema>;
export type ParseResult = { ok: true; data: Parsed } | { ok: false; errors: FormErrors };

export function parseEventForm(values: FormValues): ParseResult {
  const full = { ...Object.fromEntries(FIELDS.map((f) => [f, ""])), ...values };
  const result = schema.safeParse(full);
  const errors: FormErrors = {};

  if (!result.success) {
    for (const issue of result.error.issues) {
      errors[issue.path[0] as Field] ??= issue.message;
    }
    return { ok: false, errors };
  }

  const { startAt, endAt, feeMin, feeMax, applyDeadline } = result.data;
  if (endAt <= startAt) errors.endAt = "It must end after it starts.";
  if (feeMin !== null && feeMax !== null && feeMax < feeMin) errors.feeMax = "This must be the higher fee.";
  if (applyDeadline && applyDeadline.getTime() - endAt.getTime() > 24 * 60 * 60 * 1000) {
    errors.applyDeadline = "This is after the event ends.";
  }
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data: result.data };
}

// The same data, named the way the database names it
export function toRow(d: Parsed) {
  return {
    name: d.name,
    organizer: d.organizer,
    type: d.type,
    city: d.city,
    venue: d.venue,
    start_at: d.startAt.toISOString(),
    end_at: d.endAt.toISOString(),
    daily_hours: d.dailyHours,
    fee_min: d.feeMin,
    fee_max: d.feeMax,
    apply_deadline: d.applyDeadline?.toISOString() ?? null,
    slot_status: d.slotStatus,
    requirements: d.requirements,
    apply_url: d.applyUrl,
    social_url: d.socialUrl,
    contact_email: d.contactEmail,
  };
}

export function makeSlug(name: string): string {
  const base = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");
  return `${base || "event"}-${crypto.randomUUID().slice(0, 6)}`;
}
