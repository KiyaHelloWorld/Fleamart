"use client";

export default function ErrorPage() {
  return (
    <div className="stack">
      <h1>Something went wrong</h1>
      <p className="soft">We couldn&apos;t load this page. Try again in a moment.</p>
      {process.env.NODE_ENV === "development" && (
        <p>
          <strong>Only you see this:</strong> Supabase probably isn&apos;t answering. Check that your project isn&apos;t
          paused and that <code>.env</code> is right. To see the made-up bazaars, stop the site and run <code>npm run demo</code>.
        </p>
      )}
      <button type="button" className="btn" onClick={() => window.location.reload()}>Try again</button>
    </div>
  );
}
