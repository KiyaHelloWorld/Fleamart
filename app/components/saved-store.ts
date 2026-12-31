"use client";

import { useSyncExternalStore } from "react";

// Saved bazaars live in this browser only, so no account is needed.
const KEY = "fleamart-saved";
const listeners = new Set<() => void>();

function read(): string {
  try { return localStorage.getItem(KEY) ?? "[]"; } catch { return "[]"; }
}

function parse(raw: string): string[] {
  try {
    const list: unknown = JSON.parse(raw);
    return Array.isArray(list) ? list.filter((s) => typeof s === "string") : [];
  } catch { return []; }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener); // saved in another tab
  return () => { listeners.delete(listener); window.removeEventListener("storage", listener); };
}

// null until the browser has read the list
export function useSaved(): string[] | null {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  return raw === null ? null : parse(raw);
}

export function toggleSaved(slug: string) {
  const list = parse(read());
  const next = list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug];
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage is blocked */ }
  listeners.forEach((l) => l());
}
