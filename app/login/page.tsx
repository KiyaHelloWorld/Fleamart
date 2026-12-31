"use client";

import { Suspense, useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { sendMagicLink } from "./action";

export default function LoginPage() {
    const [ state, formAction, pending] = 
    useActionState(sendMagicLink, null);

    return (
    <main style={{ padding: 24, maxWidth: 420 }}>
      <h1>Admin login</h1>
      <form action={formAction}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          style={{ display: "block", width: "100%", margin: "8px 0", padding: 8 }}
        />
        <button type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send me a sign-in link"}
        </button>
      </form>
      {state ? (
        <p role="status">{state.message}</p>
      ) : (
        <Suspense>
          <LinkError />
        </Suspense>
      )}
    </main>
  );
}

// Shown when /auth/callback sends someone back here with ?error=link
function LinkError() {
  const params = useSearchParams();
  if (params.get("error") !== "link") return null;
  return (
    <p role="alert">
      That sign-in link didn&apos;t work. It may have expired or been opened in
      a different browser. Send a new one.
    </p>
  );
}
