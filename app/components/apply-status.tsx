import { daysUntil } from "@/lib/events/format";
import { SLOT_LABELS } from "@/lib/events/options";
import { canApply } from "@/lib/events/status";
import type { FleaEvent } from "@/lib/events/types";

// The most useful thing for a seller: can I still apply, and how long do I have?
export function ApplyStatus({ event: e, now }: { event: FleaEvent; now: Date }) {
  if (!canApply(e, now)) return <span className="soft">Applications closed</span>;

  const left = e.applyDeadline ? daysUntil(e.applyDeadline, now) : null;
  if (left !== null && left <= 7) {
    const text = left === 0 ? "Last day to apply" : `${left} ${left === 1 ? "day" : "days"} left to apply`;
    return <span className="warn">{text}</span>;
  }
  return <span className={e.slotStatus === "open" ? "ok" : "warn"}>{SLOT_LABELS[e.slotStatus]}</span>;
}
