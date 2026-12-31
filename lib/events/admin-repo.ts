import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { PUBLIC_COLUMNS, toEvent, type EventRow } from "./repo";
import type { FleaEvent, ReviewStatus } from "./types";
import type { toRow } from "./form";

// These skip the database security rules. Call requireAdmin() before all of
// them except createPendingEvent and tooManySubmissions.

export type AdminEvent = FleaEvent & { contactEmail: string };
type AdminRow = EventRow & { contact_email: string };
type EventInput = ReturnType<typeof toRow>;

const COLUMNS = `${PUBLIC_COLUMNS}, contact_email`;
const toAdminEvent = (row: AdminRow): AdminEvent => ({ ...toEvent(row), contactEmail: row.contact_email });
const DUPLICATE = "23505"; // Postgres code for breaking a unique rule

export async function listEventsByStatus(status: ReviewStatus): Promise<AdminEvent[]> {
  const { data, error } = await createAdminClient()
    .from("events")
    .select(COLUMNS)
    .eq("status", status)
    .order("start_at", { ascending: status === "pending" })
    .limit(200);
  if (error) throw error;
  return (data as unknown as AdminRow[]).map(toAdminEvent);
}

// Events in the same city that start within a day of this one, to spot duplicates
export async function listEventsNear(city: string, start: Date): Promise<AdminEvent[]> {
  const day = 24 * 60 * 60 * 1000;
  const { data, error } = await createAdminClient()
    .from("events")
    .select(COLUMNS)
    .eq("city", city)
    .neq("status", "rejected")
    .gte("start_at", new Date(start.getTime() - day).toISOString())
    .lt("start_at", new Date(start.getTime() + 2 * day).toISOString())
    .limit(5);
  if (error) throw error;
  return (data as unknown as AdminRow[]).map(toAdminEvent);
}

export async function getEventById(id: string): Promise<AdminEvent | null> {
  const { data, error } = await createAdminClient()
    .from("events").select(COLUMNS).eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? toAdminEvent(data as unknown as AdminRow) : null;
}

export async function createPendingEvent(row: EventInput, slug: string): Promise<"saved" | "duplicate"> {
  const { error } = await createAdminClient()
    .from("events").insert({ ...row, slug, status: "pending" });
  if (error?.code === DUPLICATE) return "duplicate";
  if (error) throw error;
  return "saved";
}

// Slows down spam: at most 5 events a day per email, and 30 an hour from everyone.
const DAILY_PER_EMAIL = 5;
const HOURLY_TOTAL = 30;

export async function tooManySubmissions(email: string): Promise<boolean> {
  const db = createAdminClient();
  const since = (hours: number) => new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
  const count = () => db.from("events").select("id", { count: "exact", head: true });

  const [mine, everyone] = await Promise.all([
    count().eq("contact_email", email).gte("created_at", since(24)),
    count().gte("created_at", since(1)),
  ]);
  if (mine.error) throw mine.error;
  if (everyone.error) throw everyone.error;
  return (mine.count ?? 0) >= DAILY_PER_EMAIL || (everyone.count ?? 0) >= HOURLY_TOTAL;
}

export async function updateEvent(id: string, row: EventInput): Promise<"saved" | "duplicate"> {
  const { error } = await createAdminClient().from("events").update(row).eq("id", id);
  if (error?.code === DUPLICATE) return "duplicate";
  if (error) throw error;
  return "saved";
}

export async function setEventStatus(id: string, status: ReviewStatus): Promise<void> {
  const { error } = await createAdminClient().from("events").update({ status }).eq("id", id);
  if (error) throw error;
}
