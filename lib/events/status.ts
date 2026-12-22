import { TZDate } from "@date-fns/tz";
import { endOfWeek } from "date-fns";
import type { FleaEvent, LiveBucket } from "./types"

const TZ = "Asia/Manila";

export function liveBucket(
    e: Pick<FleaEvent, "startAt" | "endAt">,
    now: Date 
): LiveBucket {
    if (now > e.endAt) return "ended";
    if (e.startAt <= now) return "now";

    const sundayNight = endOfWeek(new TZDate(now, TZ), { weekStartsOn: 1});
    if (e.startAt <= sundayNight) return "weekend";

    return "upcoming";
}

export function groupForHome(events: FleaEvent[], now: Date) {
    const groups = {
        now: [] as FleaEvent[],
        weekend: [] as FleaEvent[],
        upcoming: [] as FleaEvent[],
    };
    const sorted = [...events].sort(
        (a, b) => a.startAt.getTime() - b.startAt.getTime()
    );

    for (const e of sorted) {
        const bucket = liveBucket(e, now);
        if (bucket !== "ended") groups[bucket].push(e);
    }
    return groups;
}

export function canApply(
    e: Pick<FleaEvent, "applyDeadline" | "slotStatus" | "endAt">,
    now: Date
): boolean {
    if (e.slotStatus === "closed") return false;
    if (now > e.endAt) return false; 
    if (e.applyDeadline && now > e.applyDeadline) return false; 
    return true;
}