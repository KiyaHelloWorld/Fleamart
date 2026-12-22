import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAdmin } from "./is-admin";

// Call this at the top of every admin page and admin action.
// Not logged in → login page. Logged in but not admin → 404.
export async function requireAdmin(): Promise<{ email: string }> {
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();

  if (!user) redirect("/login");
  if (!isAdmin(user.email)) notFound();

  return { email: user.email! };
}