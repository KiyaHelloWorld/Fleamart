import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EventFacts } from "@/app/components/event-facts";
import { ApplyStatus } from "@/app/components/apply-status";
import { EventGrid } from "@/app/components/event-card";
import { Poster } from "@/app/components/poster";
import { SaveButton } from "@/app/components/save-button";
import { isDemo } from "@/lib/events/demo";
import { getEvent, getEvents } from "@/lib/events/public";
import { canApply } from "@/lib/events/status";
import { formatFee, formatWhen } from "@/lib/events/format";
import type { FleaEvent } from "@/lib/events/types";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = await getEvent((await params).slug);
  if (!event) return { title: "Event not found" };
  return { title: event.name, description: `${formatWhen(event)} at ${event.venue}, ${event.city}.` };
}

export default function EventPage({ params }: Props) {
  return (
    <>
      <p><Link href="/events">← All bazaars</Link></p>
      <Suspense fallback={<p className="soft">Loading event…</p>}>
        <EventDetails params={params} />
      </Suspense>
    </>
  );
}

async function EventDetails({ params }: Props) {
  const event = await getEvent((await params).slug);
  if (!event) notFound();

  const now = new Date();
  const similar = (await getEvents())
    .filter((e) => e.id !== event.id && (e.type === event.type || e.city === event.city) && canApply(e, now))
    .slice(0, 3);

  return (
    <>
      <div className="stack">
        <h1>{event.name}</h1>
        <p className="soft">By {event.organizer}</p>
      </div>
      <div className="split detail">
        <EventFacts event={event} />
        <Apply event={event} now={now} />
      </div>
      {similar.length > 0 && (
        <section className="stack">
          <h2>Similar bazaars</h2>
          <EventGrid events={similar} now={now} />
        </section>
      )}
    </>
  );
}

function Apply({ event: e, now }: { event: FleaEvent; now: Date }) {
  const ended = now > e.endAt;
  const open = canApply(e, now);
  const demo = isDemo();
  const popup = `demo-apply-${e.slug}`; // visited pages stay in the background, so ids must differ

  return (
    <aside className="apply sticky" aria-label="Apply">
      <Poster event={e} />
      <div className="stack">
        <div>
          <p className="price">{formatFee(e)}</p>
          <p className="soft small">Booth fee</p>
        </div>
        <p>{ended ? <strong>This event has ended.</strong> : <ApplyStatus event={e} now={now} />}</p>
        {open && !demo && !e.applyUrl && !e.socialUrl && <p>No application link yet. Check back soon.</p>}
        <div className="actions">
          {open && demo && <button type="button" className="btn primary" popoverTarget={popup}>Apply on organizer&apos;s form ↗</button>}
          {open && e.applyUrl && (
            <a className="btn primary" href={e.applyUrl} target="_blank" rel="noopener noreferrer">Apply on organizer&apos;s form ↗</a>
          )}
          {!ended && e.socialUrl && (
            <a className={open && !e.applyUrl ? "btn primary" : "btn"} href={e.socialUrl} target="_blank" rel="noopener noreferrer">
              Message the organizer ↗
            </a>
          )}
          {!ended && <SaveButton slug={e.slug} name={e.name} wide />}
        </div>
        {demo && (
          <div id={popup} popover="auto" className="popup">
            <h2>This is a demo</h2>
            <p>On the live site, this opens the organizer&apos;s own form.</p>
            <button type="button" className="btn" popoverTarget={popup} popoverTargetAction="hide">Close</button>
          </div>
        )}
      </div>
    </aside>
  );
}
