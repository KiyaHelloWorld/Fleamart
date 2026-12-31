"use server";

import type { EventFormState } from "@/app/components/event-form";
import { readPostWithAI, type PostImage } from "@/lib/ai/read-post";
import { requireAdmin } from "@/lib/auth/admin";
import { createPendingEvent, listEventsNear } from "@/lib/events/admin-repo";
import { formatWhen } from "@/lib/events/format";
import { makeSlug, parseEventForm, readForm, toRow, type FormValues } from "@/lib/events/form";
import { STATUS_LABELS } from "@/lib/events/options";
import { postToForm } from "@/lib/events/post";

export type PostState = {
  read: number; // goes up each time a post is read, so the form redraws
  text: string;
  link: string;
  error?: string;
  values?: FormValues;
  notes?: string[];
};

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const isImageType = (t: string): t is PostImage["mediaType"] => ["image/jpeg", "image/png", "image/webp"].includes(t);

export async function readPost(prev: PostState, formData: FormData): Promise<PostState> {
  const { email } = await requireAdmin();
  const text = String(formData.get("text") ?? "").trim();
  const link = String(formData.get("link") ?? "").trim();
  const file = formData.get("image");
  const fail = (error: string): PostState => ({ read: prev.read, text, link, error });

  const hasImage = file instanceof File && file.size > 0;
  if (!text && !hasImage) return fail("Paste the post's text or add a screenshot.");
  if (text.length > 10_000) return fail("That's too long. Paste only the post itself.");
  if (link && !(link.startsWith("https://") && URL.canParse(link))) return fail("The link must start with https://");

  let image: PostImage | null = null;
  if (hasImage) {
    if (!isImageType(file.type)) return fail("Use a JPG, PNG or WebP image.");
    if (file.size > MAX_IMAGE_BYTES) return fail("That image is too big. Use one under 3 MB.");
    image = { mediaType: file.type, base64: Buffer.from(await file.arrayBuffer()).toString("base64") };
  }

  const result = await readPostWithAI(text, image);
  if (!result.ok) return fail(result.message);
  if (!result.post.isEvent) return fail("This doesn't look like a bazaar or flea market post.");

  const { values, notes } = postToForm(result.post, { link, email, now: new Date() });

  if (values.city && result.post.startDate && !Number.isNaN(Date.parse(result.post.startDate))) {
    const near = await listEventsNear(values.city, new Date(`${result.post.startDate}T00:00:00+08:00`));
    for (const e of near) {
      notes.push(`Possible duplicate: ${e.name}, ${formatWhen(e)}, ${e.city} (${STATUS_LABELS[e.status]}).`);
    }
  }
  return { read: prev.read + 1, text, link, values, notes };
}

export async function addEvent(_prev: EventFormState, formData: FormData): Promise<EventFormState> {
  await requireAdmin();
  const values = readForm(formData);
  const result = parseEventForm(values);
  if (!result.ok) return { values, errors: result.errors, message: "Fix the fields marked in red." };

  const saved = await createPendingEvent(toRow(result.data), makeSlug(result.data.name));
  if (saved === "duplicate") return { values, message: "This event is already saved." };
  return { values, done: true, message: "Saved. It's in Waiting, ready for you to approve." };
}
