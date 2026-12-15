"use server"

import { AuthError } from "next-auth"

import { signIn } from "@/server/auth"
import { emailProviderId } from "@/server/auth/config"
import { LoginSchema } from "@/server/schemas/auth"

export type LoginState = { error?: string }

/** Sends a magic link (Mailgun, or SMTP/Mailpit in dev). On success Auth.js redirects to /auth/verify. */
export async function login(
	values: unknown,
	redirectTo = "/"
): Promise<LoginState> {
	const parsed = LoginSchema.safeParse(values)
	if (!parsed.success) return { error: "Please enter a valid email address." }

	try {
		await signIn(emailProviderId, {
			email: parsed.data.email,
			redirectTo: safeRedirect(redirectTo),
		})
		return {}
	} catch (error) {
		if (error instanceof AuthError) {
			return {
				error:
					error.type === "EmailSignInError"
						? "We couldn't send the sign-in email. Please try again."
						: "Something went wrong. Please try again.",
			}
		}
		// Re-throw Next.js redirects (and anything unexpected).
		throw error
	}
}

function safeRedirect(path: string) {
	return path.startsWith("/") && !path.startsWith("//") ? path : "/"
}
