"use client";

import Link from "next/link";
import { useSaved } from "@/app/components/saved-store";

// The server draws a card for every bazaar. This shows only the saved ones.
export function SavedList({ cards }: { cards: { slug: string; card: React.ReactNode }[] }) {
  const saved = useSaved();
  if (saved === null) return <p className="soft">Loading your saved bazaars…</p>;

  const mine = cards.filter((c) => saved.includes(c.slug));
  if (mine.length === 0) {
    return (
      <div className="stack">
        <h2>Nothing saved yet</h2>
        <p className="soft">Tap the bookmark on any bazaar to keep it here.</p>
        <Link className="btn primary" href="/events">See all bazaars</Link>
      </div>
    );
  }
  return <ul className="grid">{mine.map((c) => <li key={c.slug}>{c.card}</li>)}</ul>;
}
