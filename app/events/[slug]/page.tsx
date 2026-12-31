import { Suspense, cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EventFacts } from "@/app/components/event-facts";
import { createClient } from "@/lib/supabase/server";
import { getPublicEventBySlug } from "@/lib/events/repo";
import { canApply } from "@/lib/events/status";
import { formatFee, formatWhen } from "@/lib/events/format";
import type { FleaEvent } from "@/lib/events/types";

type Props = { params: Promise<{ slug: string }> };

// cache() lets the title and the page share one database call
const getEvent = cache(async (slug: string) => getPublicEventBySlug(await createClient(), slug));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = await getEvent((await params).slug);
  if (!event) return { title: "Event not found" };
  return { title: event.name, description: `${formatWhen(event)} at ${event.venue}, ${event.city}.` };
}

export default function EventPage({ params }: Props) {
  return (
    <>
      <p><Link href="/">← All events</Link></p>
      <Suspense fallback={<p className="soft">Loading event…</p>}>
        <EventDetails params={params} />
      </Suspense>
    </>
  );
}

async function EventDetails({ params }: Props) {
  const event = await getEvent((await params).slug);
  if (!event) notFound();

  return (
    <>
      <div className="stack">
        <h1>{event.name}</h1>
        <p className="soft">By {event.organizer}</p>
      </div>
      <div className="split detail">
        <EventFacts event={event} />
        <Apply event={event} now={new Date()} />
      </div>
    </>
  );
}

function Apply({ event: e, now }: { event: FleaEvent; now: Date }) {
  if (now > e.endAt) return <p className="apply"><strong>This event has ended.</strong></p>;

  const open = canApply(e, now);
  return (
    <div className="apply sticky stack">
      <div>
        <p className="price">{formatFee(e)}</p>
        <p className="soft small">Booth fee</p>
      </div>
      {!open && <p><strong>Applications are closed.</strong></p>}
      {open && !e.applyUrl && !e.socialUrl && <p>No application link yet. Check back soon.</p>}
      <div className="actions">
        {open && e.applyUrl && (
          <a className="btn primary" href={e.applyUrl} target="_blank" rel="noopener noreferrer">Apply on organizer&apos;s form ↗</a>
        )}
        {e.socialUrl && (
          <a className={open && !e.applyUrl ? "btn primary" : "btn"} href={e.socialUrl} target="_blank" rel="noopener noreferrer">
            Message the organizer ↗
          </a>
        )}
      </div>
    </div>
  );
}
