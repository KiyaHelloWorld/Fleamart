import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

// The page shell shows instantly
export default function Home() {
  return (
    <main style={{ padding: 24 }}>
      <h1>Connection test</h1>
      <Suspense fallback={<p>Loading events…</p>}>
        <EventList />
      </Suspense>
    </main>
  );
}

// The live database part loads inside Suspense
async function EventList() {
  const db = await createClient();
  const { data, error } = await db.from("events").select("name, status");

  if (error) return <p style={{ color: "red" }}>Error: {error.message}</p>;

  return (
    <ul>
      {data?.map((e) => (
        <li key={e.name}>{e.name} ({e.status})</li>
      ))}
    </ul>
  );
}