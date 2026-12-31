import { Suspense } from "react";
import Form from "next/form";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { listPublicEvents } from "@/lib/events/repo";
import { canApply, groupForHome } from "@/lib/events/status";
import { formatFee, formatWhen } from "@/lib/events/format";
import { CITIES, SLOT_LABELS, TYPE_LABELS, isEventType } from "@/lib/events/options";
import type { FleaEvent } from "@/lib/events/types";

type Search = Promise<{ [key: string]: string | string[] | undefined }>;

export default function Home({ searchParams }: { searchParams: Search }) {
  return (
    <>
      <div className="stack">
        <h1>Find a bazaar to sell at</h1>
        <p className="soft">Flea markets and bazaars in Metro Manila, with booth fees, deadlines and how to apply.</p>
      </div>
      <Suspense fallback={<p className="soft">Loading events…</p>}>
        <Events searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Events({ searchParams }: { searchParams: Search }) {
  const params = await searchParams;
  const city = CITIES.find((c) => c === params.city);
  const type = isEventType(params.type) ? params.type : undefined;

  const events = await listPublicEvents(await createClient(), { city, type });
  const now = new Date();
  const groups = groupForHome(events, now);

  return (
    <div className="split browse">
      <Form action="/" className="filters sticky" key={`${city}-${type}`}>
        <div className="field">
          <label htmlFor="city">City</label>
          <select id="city" name="city" defaultValue={city ?? ""}>
            <option value="">All cities</option>
            {CITIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="type">Type</label>
          <select id="type" name="type" defaultValue={type ?? ""}>
            <option value="">All types</option>
            {Object.entries(TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <button type="submit" className="btn">Filter</button>
      </Form>

      <div className="results">
        <Section title="Happening now" events={groups.now} now={now} />
        <Section title="This week" events={groups.weekend} now={now} />
        <Section title="Upcoming" events={groups.upcoming} now={now} />

        {events.length === 0 && (
          <div className="stack">
            <h2>No events {city || type ? "match these filters" : "yet"}</h2>
            {city || type
              ? <Link href="/">Show all events</Link>
              : <Link href="/list-your-event">List the first one</Link>}
          </div>
        )}
      </div>
    </div>
  );
}

function Section({ title, events, now }: { title: string; events: FleaEvent[]; now: Date }) {
  if (events.length === 0) return null;
  return (
    <section>
      <h2>{title}</h2>
      <ul className="event-list cards">
        {events.map((e) => (
          <li key={e.id}>
            <Link href={`/events/${e.slug}`} className="event-link">
              <span>
                <strong>{e.name}</strong><br />
                <span className="soft small">{formatWhen(e)} · {e.city}</span>
              </span>
              <span className="small">
                {formatFee(e)}{" · "}
                <Slots event={e} now={now} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Slots({ event, now }: { event: FleaEvent; now: Date }) {
  if (!canApply(event, now)) return <span className="soft">Applications closed</span>;
  return <span className={event.slotStatus === "open" ? "ok" : "warn"}>{SLOT_LABELS[event.slotStatus]}</span>;
}
