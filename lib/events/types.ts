export type EventType = "food" | "crafts" | "thrift" | "seasonal_event" | "mixed";
export type SlotStatus = "open" | "almost_full" | "closed";
export type ReviewStatus = "pending" | "approved" | "rejected";
export type LiveBucket = "now" | "weekend" | "upcoming" | "ended";

export interface FleaEvent{
    id: string;
    slug: string;
    name: string;
    organizer: string;
    type: EventType;
    region: string;
    city: string;
    venue: string;
    startAt: Date;
    endAt: Date;
    dailyHours: string | null;
    feeMin: number | null;
    feeMax: number | null;
    applyDeadline: Date | null;
    slotStatus: SlotStatus;
    requirements: string[];
    applyUrl: string | null;
    socialUrl: string | null;
    imageUrls: string[];
    status: ReviewStatus;
}