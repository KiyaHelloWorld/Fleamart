"use server";

import type { EventFormState } from "@/app/components/event-form";
import { createPendingEvent, tooManySubmissions } from "@/lib/events/admin-repo";
import { isDemo } from "@/lib/events/demo";
import { makeSlug, parseEventForm, readForm, toRow } from "@/lib/events/form";

const THANKS = "Thanks! We'll check your event before it goes live.";

export async function submitEvent(_prev: EventFormState, formData: FormData): Promise<EventFormState> {
  const values = readForm(formData);
  if (formData.get("website")) return { values: {}, done: true, message: THANKS };

  const result = parseEventForm(values);
  if (!result.ok) return { values, errors: result.errors, message: "Fix the fields marked in red." };
  if (result.data.endAt < new Date()) {
    return { values, errors: { endAt: "This event has already ended." }, message: "Fix the fields marked in red." };
  }

  if (isDemo()) return { values: {}, done: true, message: "Form works! This is a demo, so nothing was sent." };

  try {
    if (await tooManySubmissions(result.data.contactEmail)) {
      return { values, message: "We've had too many events sent in. Try again tomorrow." };
    }
    const saved = await createPendingEvent(toRow(result.data), makeSlug(result.data.name));
    if (saved === "duplicate") return { values, message: "You've already sent this event." };
  } catch (error) {
    console.error("Couldn't save a submission", error);
    return { values, message: "We couldn't save your event. Try again in a moment." };
  }
  return { values: {}, done: true, message: THANKS };
}
