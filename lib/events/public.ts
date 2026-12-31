import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { demoEvents, isDemo } from "./demo";
import { getPublicEventBySlug, listPublicEvents } from "./repo";
import type { FleaEvent } from "./types";

// What the public pages read: the database, or made-up bazaars in demo mode.
// cache() lets parts of the same page share one read.
export const getEvents = cache(async (): Promise<FleaEvent[]> => {
  if (!isDemo()) return listPublicEvents(await createClient());
  await connection();
  const now = new Date();
  return demoEvents(now).filter((e) => e.endAt >= now);
});

export const getEvent = cache(async (slug: string): Promise<FleaEvent | null> => {
  if (!isDemo()) return getPublicEventBySlug(await createClient(), slug);
  await connection();
  return demoEvents(new Date()).find((e) => e.slug === slug) ?? null;
});
