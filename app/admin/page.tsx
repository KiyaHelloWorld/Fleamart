import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth/admin";

export default function AdminPage() {
  return (
    <main style={{ padding: 24 }}>
      <Suspense fallback={<p>Checking your access…</p>}>
        <AdminHome />
      </Suspense>
    </main>
  );
}

async function AdminHome() {
  const { email } = await requireAdmin();

  return (
    <>
      <h1>Admin</h1>
      <p>Signed in as {email}</p>
    </>
  );
}
