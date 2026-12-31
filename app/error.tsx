"use client";

export default function ErrorPage() {
  return (
    <div className="stack">
      <h1>Something went wrong</h1>
      <p className="soft">We couldn&apos;t load this page. Try again in a moment.</p>
      <button type="button" className="btn" onClick={() => window.location.reload()}>Try again</button>
    </div>
  );
}
