"use server";

import { createClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/auth/is-admin";

export type LoginState = {
	message: string
} | null; 
export async function sendMagicLink (
	_prev: LoginState,
	formData: FormData
): Promise<LoginState> {
	const email = String(formData.get("email") ?? "").trim();
	if (!email) return {
		message: "Enter your email."
	};

	if (isAdmin(email)) {
		const db = await createClient();
		const { error } = await db.auth.signInWithOtp({
			email, 
			options: {
				emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
			},
		});
		if (error) return { message: `Couldn't send the link: ${error.message}` };
	}

	// Same message for everyone, so strangers can't find out who is an admin.
	return { message: "If that email is an admin, a sign-in link is on its way." };
}
