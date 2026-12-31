"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { EventFormState } from "@/app/components/event-form";
import { requireAdmin } from "@/lib/auth/admin";
import { setEventStatus, updateEvent } from "@/lib/events/admin-repo";
import { parseEventForm, readForm, toRow } from "@/lib/events/form";
import { isReviewStatus } from "@/lib/events/options";
import { createClient } from "@/lib/supabase/server";

export async function changeStatus(formData: FormData) {
  await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const status = formData.get("status");
  if (!isReviewStatus(status)) throw new Error("Unknown status");
  await setEventStatus(id, status);
  refresh();
}

export async function saveEvent(id: string, _prev: EventFormState, formData: FormData): Promise<EventFormState> {
  await requireAdmin();
  const eventId = z.uuid().parse(id);
  const values = readForm(formData);
  const result = parseEventForm(values);
  if (!result.ok) return { values, errors: result.errors, message: "Fix the fields marked in red." };

  const saved = await updateEvent(eventId, toRow(result.data));
  if (saved === "duplicate") return { values, message: "Another event already has this name, email and start time." };
  return { values, done: true, message: "Saved." };
}

export async function signOut() {
  const db = await createClient();
  await db.auth.signOut();
  redirect("/login");
}
