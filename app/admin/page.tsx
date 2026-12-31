import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { EventFacts } from "@/app/components/event-facts";
import { SubmitButton } from "@/app/components/submit-button";
import { requireAdmin } from "@/lib/auth/admin";
import { listEventsByStatus, type AdminEvent } from "@/lib/events/admin-repo";
import { formatWhen } from "@/lib/events/format";
import { STATUS_LABELS, isReviewStatus } from "@/lib/events/options";
import type { ReviewStatus } from "@/lib/events/types";
import { changeStatus, signOut } from "./actions";

export const metadata: Metadata = { title: "Review events", robots: { index: false } };

type Search = Promise<{ [key: string]: string | string[] | undefined }>;

export default function AdminPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<p className="soft">Checking your access…</p>}>
      <Queue searchParams={searchParams} />
    </Suspense>
  );
}

async function Queue({ searchParams }: { searchParams: Search }) {
  const { email } = await requireAdmin();
  const params = await searchParams;
  const status: ReviewStatus = isReviewStatus(params.status) ? params.status : "pending";
  const events = await listEventsByStatus(status);

  return (
    <>
      <div className="between">
        <div>
          <h1>Review events</h1>
          <p className="soft small">Signed in as {email}</p>
        </div>
        <div className="actions">
          <Link className="btn" href="/admin/add">Add from a post</Link>
          <form action={signOut}><SubmitButton>Sign out</SubmitButton></form>
        </div>
      </div>
      <nav className="tabs" aria-label="Event status">
        {Object.entries(STATUS_LABELS).map(([value, label]) => (
          <Link key={value} href={`/admin?status=${value}`} aria-current={value === status ? "page" : undefined}>{label}</Link>
        ))}
      </nav>
      {events.length === 0
        ? <p className="soft">{status === "pending" ? "All caught up. New events show up here." : "Nothing here yet."}</p>
        : <ul className="event-list">{events.map((e) => <ReviewItem key={e.id} event={e} />)}</ul>}
    </>
  );
}

function ReviewItem({ event: e }: { event: AdminEvent }) {
  return (
    <li className="review">
      <div>
        <h2>{e.name}</h2>
        <p className="soft small">{formatWhen(e)} · {e.city} · {e.organizer}</p>
      </div>
      <details>
        <summary>Details and links</summary>
        <EventFacts event={e} />
        <dl className="facts">
          <dt>Apply link</dt><dd>{e.applyUrl ? <a href={e.applyUrl} target="_blank" rel="noopener noreferrer">{e.applyUrl}</a> : "None"}</dd>
          <dt>Social</dt><dd>{e.socialUrl ? <a href={e.socialUrl} target="_blank" rel="noopener noreferrer">{e.socialUrl}</a> : "None"}</dd>
          <dt>Sent by</dt><dd>{e.contactEmail}</dd>
        </dl>
      </details>
      <div className="actions">
        {e.status !== "approved" && <StatusButton id={e.id} status="approved" primary>Approve</StatusButton>}
        {e.status !== "rejected" && <StatusButton id={e.id} status="rejected">{e.status === "approved" ? "Take down" : "Reject"}</StatusButton>}
        <Link className="btn" href={`/admin/events/${e.id}`}>Edit</Link>
        {e.status === "approved" && <Link className="btn" href={`/events/${e.slug}`}>View page</Link>}
      </div>
    </li>
  );
}

function StatusButton({ id, status, primary, children }: { id: string; status: ReviewStatus; primary?: boolean; children: React.ReactNode }) {
  return (
    <form action={changeStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <SubmitButton primary={primary}>{children}</SubmitButton>
    </form>
  );
}
