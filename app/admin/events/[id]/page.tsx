import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { EventForm } from "@/app/components/event-form";
import { requireAdmin } from "@/lib/auth/admin";
import { getEventById } from "@/lib/events/admin-repo";
import { toManilaDate, toManilaInput } from "@/lib/events/format";
import { saveEvent } from "../../actions";

export const metadata: Metadata = { title: "Edit event", robots: { index: false } };

type Props = { params: Promise<{ id: string }> };

export default function EditEventPage({ params }: Props) {
  return (
    <Suspense fallback={<p className="soft">Loading event…</p>}>
      <EditEvent params={params} />
    </Suspense>
  );
}

async function EditEvent({ params }: Props) {
  await requireAdmin();
  const id = z.uuid().safeParse((await params).id);
  const e = id.success ? await getEventById(id.data) : null;
  if (!e) notFound();

  return (
    <>
      <p><Link href={`/admin?status=${e.status}`}>← Back to review</Link></p>
      <h1>Edit event</h1>
      <EventForm
        action={saveEvent.bind(null, e.id)}
        submitLabel="Save changes"
        initial={{
          name: e.name,
          organizer: e.organizer,
          type: e.type,
          city: e.city,
          venue: e.venue,
          startAt: toManilaInput(e.startAt),
          endAt: toManilaInput(e.endAt),
          dailyHours: e.dailyHours ?? "",
          feeMin: e.feeMin?.toString() ?? "",
          feeMax: e.feeMax?.toString() ?? "",
          applyDeadline: e.applyDeadline ? toManilaDate(e.applyDeadline) : "",
          slotStatus: e.slotStatus,
          requirements: e.requirements.join("\n"),
          applyUrl: e.applyUrl ?? "",
          socialUrl: e.socialUrl ?? "",
          contactEmail: e.contactEmail,
        }}
      />
    </>
  );
}
