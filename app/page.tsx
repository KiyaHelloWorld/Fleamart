import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const db = await createClient();
  const { data, error } = await db.from("events").select("name, status");

  return(
    <main style={{ padding: 24 }}>
      <h1>Connection test</h1>
      {error && <p style={{ color: "red" }}>Error: {error.message}</p>}
      <ul>
        {data?.map((e) => (
          <li key={e.name}>{e.name} ({e.status})</li>
        ))}
      </ul>
    </main>
  );
}