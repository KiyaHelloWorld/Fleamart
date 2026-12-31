import { Suspense } from "react";
import Form from "next/form";
import Link from "next/link";
import { EventGrid } from "@/app/components/event-card";
import { browseEvents, readFilters } from "@/lib/events/browse";
import { TYPE_LABELS } from "@/lib/events/options";
import { getEvents } from "@/lib/events/public";
import { canApply } from "@/lib/events/status";
import type { FleaEvent } from "@/lib/events/types";

export default function Home() {
  return (
    <>
      <div className="stack">
        <h1>Find a bazaar to sell at</h1>
        <p className="soft">Flea markets and bazaars in Metro Manila, with booth fees, deadlines and how to apply.</p>
        <Form action="/events" className="search home-search">
          <input name="q" type="search" aria-label="Search bazaars" placeholder="Name, place or organizer" enterKeyHint="search" />
          <button type="submit" className="btn primary">Search</button>
        </Form>
      </div>
      <Suspense fallback={<p className="soft">Loading bazaars…</p>}>
        <Highlights />
      </Suspense>
      <section className="organizers">
        <div>
          <h2>Running a bazaar?</h2>
          <p className="soft">List it for free and reach sellers looking for a booth.</p>
        </div>
        <Link className="btn" href="/list-your-event">List your event</Link>
      </section>
    </>
  );
}

async function Highlights() {
  const events = await getEvents();
  const now = new Date();
  if (events.length === 0) return <p>No bazaars yet. <Link href="/list-your-event">List the first one</Link></p>;

  const applySoon = browseEvents(events, readFilters({ open: "1", sort: "deadline" }), now).filter((e) => e.applyDeadline).slice(0, 4);
  const later = events.filter((e) => !applySoon.includes(e) && canApply(e, now)).slice(0, 8);

  return (
    <>
      <nav aria-label="Bazaar types" className="types">
        {Object.entries(TYPE_LABELS).map(([type, label]) => (
          <Link key={type} href={`/events?type=${type}`} className={`type-link ${type}`}>
            {label} <span>{events.filter((e) => e.type === type).length}</span>
          </Link>
        ))}
      </nav>
      <Section title="Apply soon" events={applySoon} now={now} />
      <Section title="Coming up" events={later} now={now} />
      <p><Link className="btn primary" href="/events">See all {events.length} bazaars</Link></p>
    </>
  );
}

function Section({ title, events, now }: { title: string; events: FleaEvent[]; now: Date }) {
  if (events.length === 0) return null;
  return (
    <section className="stack">
      <h2>{title}</h2>
      <EventGrid events={events} now={now} />
    </section>
  );
}
