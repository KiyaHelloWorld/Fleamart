import Link from "next/link";
import { formatFee, formatWhen } from "@/lib/events/format";
import type { FleaEvent } from "@/lib/events/types";
import { ApplyStatus } from "./apply-status";
import { Poster } from "./poster";
import { SaveButton } from "./save-button";

export function EventCard({ event: e, now }: { event: FleaEvent; now: Date }) {
  return (
    <article className="card">
      <Poster event={e} />
      <div className="card-body">
        <h3><Link href={`/events/${e.slug}`}>{e.name}</Link></h3>
        <p className="soft small">{formatWhen(e)}<br />{e.venue}, {e.city}</p>
        <p className="card-fee">
          <strong>{formatFee(e)}</strong>
          <span className="small"><ApplyStatus event={e} now={now} /></span>
        </p>
      </div>
      <SaveButton slug={e.slug} name={e.name} />
    </article>
  );
}

export function EventGrid({ events, now }: { events: FleaEvent[]; now: Date }) {
  return (
    <ul className="grid">
      {events.map((e) => <li key={e.id}><EventCard event={e} now={now} /></li>)}
    </ul>
  );
}
