import Link from "next/link";

export default function NotFound() {
  return (
    <div className="stack">
      <h1>Page not found</h1>
      <p className="soft">It may have been taken down, or the link is wrong.</p>
      <Link href="/">See all events</Link>
    </div>
  );
}
