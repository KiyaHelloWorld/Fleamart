import { Suspense } from "react";
import type { Metadata } from "next";
import { EventCard } from "@/app/components/event-card";
import { getEvents } from "@/lib/events/public";
import { SavedList } from "./saved-list";

export const metadata: Metadata = { title: "Saved bazaars" };

export default function SavedPage() {
  return (
    <>
      <div className="stack">
        <h1>Saved bazaars</h1>
        <p className="soft">Kept on this device only. Bazaars drop off once they end.</p>
      </div>
      <Suspense fallback={<p className="soft">Loading your saved bazaars…</p>}>
        <Saved />
      </Suspense>
    </>
  );
}

async function Saved() {
  const events = await getEvents();
  const now = new Date();
  return <SavedList cards={events.map((e) => ({ slug: e.slug, card: <EventCard event={e} now={now} /> }))} />;
}
