"use client";

import { toggleSaved, useSaved } from "./saved-store";

export function SaveButton({ slug, name, wide }: { slug: string; name: string; wide?: boolean }) {
  const saved = useSaved()?.includes(slug) ?? false;
  return (
    <button
      type="button"
      className={wide ? "btn" : "save"}
      aria-pressed={saved}
      aria-label={wide ? undefined : `Save ${name}`}
      onClick={() => toggleSaved(slug)}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
        <path d="M6 3h12v18l-6-4.5L6 21z" />
      </svg>
      {wide && (saved ? "Saved" : "Save for later")}
    </button>
  );
}
