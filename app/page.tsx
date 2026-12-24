import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { listPublicEvents } from "@/lib/events/repo";
import { groupForHome } from "@/lib/events/status";
import type { FleaEvent } from "@/lib/events/types";

export default function Home() {
  return (
    <main style={{ padding: 24 }}>
      <h1>Fleamart backend test</h1>
      <Suspense fallback={<p>Loading events…</p>}>
        <EventSections />
      </Suspense>
    </main>
  );
}

async function EventSections() {
  const db = await createClient();
  const events = await listPublicEvents(db);
  const groups = groupForHome(events, new Date());

  return (
    <>
      <Section title="Happening now" events={groups.now} />
      <Section title="This weekend" events={groups.weekend} />
      <Section title="Upcoming" events={groups.upcoming} />
    </>
  );
}

function Section({ title, events }: { title: string; events: FleaEvent[] }) {
  return (
    <section>
      <h2>{title} ({events.length})</h2>
      <ul>
        {events.map((e) => (
          <li key={e.id}>{e.name}, {e.city}</li>
        ))}
      </ul>
    </section>
  );
}