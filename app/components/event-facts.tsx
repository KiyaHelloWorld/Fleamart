import { formatDay, formatFee, formatWhen } from "@/lib/events/format";
import { SLOT_LABELS, TYPE_LABELS } from "@/lib/events/options";
import type { FleaEvent } from "@/lib/events/types";

export function EventFacts({ event: e }: { event: FleaEvent }) {
  const place = encodeURIComponent(`${e.venue}, ${e.city}, Metro Manila`);
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${place}`;

  return (
    <dl className="facts">
      <dt>When</dt>
      <dd>{formatWhen(e)}{e.dailyHours && <><br />{e.dailyHours}</>}</dd>
      <dt>Where</dt><dd>
        {e.venue}, {e.city}<br />
        <a href={mapUrl} target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a>
      </dd>
      <dt>Type</dt><dd>{TYPE_LABELS[e.type]}</dd>
      <dt>Booth fee</dt><dd>{formatFee(e)}</dd>
      <dt>Apply by</dt><dd>{e.applyDeadline ? formatDay(e.applyDeadline) : "Ask organizer"}</dd>
      <dt>Slots</dt><dd>{SLOT_LABELS[e.slotStatus]}</dd>
      <dt>Needs</dt>
      <dd>
        {e.requirements.length
          ? <ul>{e.requirements.map((r, i) => <li key={i}>{r}</li>)}</ul>
          : "Ask organizer"}
      </dd>
    </dl>
  );
}
