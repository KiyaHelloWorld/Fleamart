import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// The magic link lands here with a one-time code. Trade it for a login session.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (!code) redirect("/login?error=link");

  const db = await createClient();
  const { error } = await db.auth.exchangeCodeForSession(code);
  if (error) redirect("/login?error=link");

  redirect("/admin");
}
