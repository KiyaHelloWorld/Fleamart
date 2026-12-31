import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { EventGrid } from "@/app/components/event-card";
import { browseEvents, hasFilters, readFilters } from "@/lib/events/browse";
import { getEvents } from "@/lib/events/public";
import { FilterForm } from "./filter-form";

export const metadata: Metadata = { title: "All bazaars" };

type Search = Promise<{ [key: string]: string | string[] | undefined }>;

export default function BrowsePage({ searchParams }: { searchParams: Search }) {
  return (
    <>
      <h1>All bazaars</h1>
      <Suspense fallback={<p className="soft">Loading bazaars…</p>}>
        <Browse searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Browse({ searchParams }: { searchParams: Search }) {
  const filters = readFilters(await searchParams);
  const all = await getEvents();
  const now = new Date();
  const events = browseEvents(all, filters, now);

  return (
    <div className="split browse">
      <FilterForm filters={filters} />
      <div className="stack results">
        <h2 role="status" className="count">{events.length} {events.length === 1 ? "bazaar" : "bazaars"}</h2>
        {events.length > 0 && <EventGrid events={events} now={now} />}
        {events.length === 0 && (hasFilters(filters)
          ? <><p>No bazaars match. Try fewer filters.</p><Link className="btn" href="/events">Show all bazaars</Link></>
          : <><p>No bazaars yet.</p><Link className="btn" href="/list-your-event">List the first one</Link></>)}
      </div>
    </div>
  );
}
