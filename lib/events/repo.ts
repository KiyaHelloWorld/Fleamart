import type { SupabaseClient } from "@supabase/supabase-js";
import type { EventType, FleaEvent, ReviewStatus, SlotStatus } from "./types";

export const PUBLIC_COLUMNS = 
    "id, slug, name, organizer, type, region, city, venue, start_at, end_at, daily_hours, fee_min, fee_max, apply_deadline, slot_status, requirements, apply_url, social_url, image_urls, status";

// A row exactly as the database returns it
export interface EventRow {
    id: string;
    slug: string;
    name: string;
    organizer: string;
    type: EventType;
    region: string;
    city: string;
    venue: string;
    start_at: string;
    end_at: string;
    daily_hours: string | null;
    fee_min: number | null;
    fee_max: number | null;
    apply_deadline: string | null;
    slot_status: SlotStatus;
    requirements: string[] | null;
    apply_url: string | null;
    social_url: string | null;
    image_urls: string[] | null;
    status: ReviewStatus;
}

export function toEvent(row: EventRow): FleaEvent {
    return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    organizer: row.organizer,
    type: row.type,
    region: row.region,
    city: row.city,
    venue: row.venue,
    startAt: new Date(row.start_at),
    endAt: new Date(row.end_at),
    dailyHours: row.daily_hours,
    feeMin: row.fee_min,
    feeMax: row.fee_max,
    applyDeadline: row.apply_deadline ? new Date(row.apply_deadline) : null,
    slotStatus: row.slot_status,
    requirements: row.requirements ?? [],
    applyUrl: row.apply_url,
    socialUrl: row.social_url,
    imageUrls: row.image_urls ?? [],
    status: row.status,
  };
}

export async function listPublicEvents(
    db: SupabaseClient,
    filters: { city?: string; type?: EventType } = {}
): Promise<FleaEvent[]> {
    let query = db 
    .from("events")
    .select(PUBLIC_COLUMNS)
    .eq("status", "approved")
    .gte("end_at", new Date().toISOString())
    .order("start_at", { ascending: true });

    if (filters.city) query = query.eq("city", filters.city);
    if (filters.type) query = query.eq("type", filters.type);

    const { data, error } = await query;
    if (error) throw error;
    return ((data ?? []) as unknown as EventRow[]).map(toEvent);
}

export async function getPublicEventBySlug(
    db: SupabaseClient, 
    slug: string,
): Promise<FleaEvent | null> {
    const { data, error } = await db 
    .from("events")
    .select(PUBLIC_COLUMNS)
    .eq("status", "approved")
    .eq("slug", slug)
    .maybeSingle();

    if(error)throw error;
    return data ? toEvent(data as unknown as EventRow) : null; 
}