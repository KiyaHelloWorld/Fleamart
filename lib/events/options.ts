import type { EventType, ReviewStatus, SlotStatus } from "./types";

// Labels for the values the database allows
export const TYPE_LABELS: Record<EventType, string> = {
  mixed: "Mixed",
  food: "Food",
  crafts: "Crafts",
  thrift: "Thrift",
  seasonal_event: "Holiday / seasonal",
};

export const SLOT_LABELS: Record<SlotStatus, string> = {
  open: "Slots open",
  almost_full: "Almost full",
  closed: "Slots closed",
};

export const STATUS_LABELS: Record<ReviewStatus, string> = {
  pending: "Waiting",
  approved: "Live",
  rejected: "Rejected",
};

export const CITIES = [
  "Caloocan", "Las Piñas", "Makati", "Malabon", "Mandaluyong", "Manila",
  "Marikina", "Muntinlupa", "Navotas", "Parañaque", "Pasay", "Pasig",
  "Pateros", "Quezon City", "San Juan", "Taguig", "Valenzuela",
] as const;

export function isEventType(v: unknown): v is EventType {
  return typeof v === "string" && Object.hasOwn(TYPE_LABELS, v);
}

export function isReviewStatus(v: unknown): v is ReviewStatus {
  return typeof v === "string" && Object.hasOwn(STATUS_LABELS, v);
}
