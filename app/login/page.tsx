"use client";

import { Suspense, useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { sendMagicLink } from "./action";

export default function LoginPage() {
    const [ state, formAction, pending] = 
    useActionState(sendMagicLink, null);

    return (
    <div className="stack" style={{ maxWidth: 420 }}>
      <h1>Admin login</h1>
      <form action={formAction} className="stack" style={{ width: "100%" }}>
        <div className="field" style={{ width: "100%" }}>
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <button type="submit" className="btn primary" disabled={pending}>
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
    </div>
  );
}

// Shown when /auth/callback sends someone back here with ?error=link
function LinkError() {
  const params = useSearchParams();
  if (params.get("error") !== "link") return null;
  return (
    <p role="alert" className="error">
      That sign-in link didn&apos;t work. It may have expired or been opened in
      a different browser. Send a new one.
    </p>
  );
}
