"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton({ children, primary = false }: { children: React.ReactNode; primary?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={primary ? "btn primary" : "btn"} disabled={pending}>
      {pending ? "Please wait…" : children}
    </button>
  );
}
