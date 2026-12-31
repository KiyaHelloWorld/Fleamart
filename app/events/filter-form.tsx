"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FEE_LIMITS, FILTER_NAMES, SORT_LABELS, WHEN_LABELS, hasFilters, type Filters } from "@/lib/events/browse";
import { CITIES, TYPE_LABELS } from "@/lib/events/options";

export function FilterForm({ filters }: { filters: Filters }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const uid = useId(); // visited pages stay in the background, so ids must differ
  const [open, setOpen] = useState(false); // phones and tablets only
  const [pending, startTransition] = useTransition();

  // Match the fields to the address after Clear or the back button
  useEffect(() => {
    for (const name of FILTER_NAMES) {
      const field = form.current?.elements.namedItem(name);
      if (field === document.activeElement && name === "q") continue; // still typing
      if (field instanceof HTMLInputElement && field.type === "checkbox") field.checked = filters[name] === "1";
      else if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement) field.value = filters[name];
    }
  }, [filters]);

  function show(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const query = new URLSearchParams();
    for (const [name, value] of new FormData(e.currentTarget)) {
      if (typeof value === "string" && value.trim()) query.set(name, value.trim());
    }
    startTransition(() => router.push(query.size ? `/events?${query}` : "/events", { scroll: false }));
  }

  const select = (name: keyof Filters, label: string, any: string, options: [string, string][]) => (
    <div className="field">
      <label htmlFor={`${uid}-${name}`}>{label}</label>
      <select id={`${uid}-${name}`} name={name} defaultValue={filters[name]} onChange={(e) => e.currentTarget.form?.requestSubmit()}>
        <option value="">{any}</option>
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </div>
  );

  return (
    <form ref={form} action="/events" onSubmit={show} className="browse-form sticky" aria-busy={pending}>
      <div className="field">
        <label htmlFor={`${uid}-q`}>Search</label>
        <div className="search">
          <input id={`${uid}-q`} name="q" type="search" defaultValue={filters.q} placeholder="Name or place" enterKeyHint="search" />
          <button type="submit" className="btn">Go</button>
        </div>
      </div>
      <button type="button" className="btn filter-toggle" aria-expanded={open} aria-controls={`${uid}-more`} onClick={() => setOpen(!open)}>
        {open ? "Hide filters" : "Filters and sorting"}
      </button>
      <div id={`${uid}-more`} className={open ? "more-filters open" : "more-filters"}>
        {select("city", "City", "All cities", CITIES.map((c) => [c, c]))}
        {select("type", "Type", "All types", Object.entries(TYPE_LABELS))}
        {select("fee", "Booth fee", "Any fee", FEE_LIMITS.map((n) => [String(n), `₱${n.toLocaleString("en-PH")} or less`]))}
        {select("when", "When", "Any date", Object.entries(WHEN_LABELS))}
        {select("sort", "Sort by", SORT_LABELS.date, [["deadline", SORT_LABELS.deadline], ["fee", SORT_LABELS.fee]])}
        <label className="check">
          <input type="checkbox" name="open" value="1" defaultChecked={filters.open === "1"} onChange={(e) => e.currentTarget.form?.requestSubmit()} />
          Still taking sellers
        </label>
      </div>
      {hasFilters(filters) && <Link href="/events" scroll={false}>Clear filters</Link>}
    </form>
  );
}
