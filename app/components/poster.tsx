import { posterDate } from "@/lib/events/format";
import { TYPE_LABELS } from "@/lib/events/options";
import type { FleaEvent } from "@/lib/events/types";

// A market stall with the date on it. The color shows the type of bazaar.
export function Poster({ event }: { event: Pick<FleaEvent, "type" | "startAt" | "endAt"> }) {
  const { weekday, days, month } = posterDate(event);
  return (
    <div className={`poster ${event.type}`} aria-hidden="true">
      <span className="poster-days">{days}</span>
      <span className="poster-month">{month}<br />{weekday}</span>
      <span className="poster-type">{TYPE_LABELS[event.type]}</span>
    </div>
  );
}
