"use server";

import { useActionState } from "react";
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
      {state && <p>{state.message}</p>}
    </main>
  );
}