import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin";
import { PostReader } from "./post-reader";

export const metadata: Metadata = { title: "Add from a post", robots: { index: false } };

export default function AddFromPostPage() {
  return (
    <Suspense fallback={<p className="soft">Checking your access…</p>}>
      <AddFromPost />
    </Suspense>
  );
}

async function AddFromPost() {
  await requireAdmin();
  return (
    <>
      <p><Link href="/admin">← Back to review</Link></p>
      <div className="stack">
        <h1>Add from a post</h1>
        <p className="soft">Paste a Facebook or Instagram post and AI fills in the event for you to check.</p>
      </div>
      <PostReader />
    </>
  );
}
