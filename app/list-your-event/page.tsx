import type { Metadata } from "next";
import { EventForm } from "@/app/components/event-form";
import { submitEvent } from "./actions";

export const metadata: Metadata = { title: "List your event" };

export default function ListYourEvent() {
  return (
    <div className="split form">
      <div className="stack sticky">
        <h1>List your event for free</h1>
        <p className="soft">We check every event before it goes live. Times are in Manila time.</p>
      </div>
      <EventForm action={submitEvent} initial={{ slotStatus: "open" }} submitLabel="Send for review" />
    </div>
  );
}
