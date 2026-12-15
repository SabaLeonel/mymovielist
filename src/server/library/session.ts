import "server-only"

import { redirect } from "next/navigation"

import { auth } from "@/server/auth"

/** The signed-in user's id, or null. */
export async function currentUserId() {
	const session = await auth()
	return session?.user?.id ?? null
}

/** For pages: the user id, or a redirect to sign-in that comes back here. */
export async function requireUserId(callbackPath: string) {
	const id = await currentUserId()
	if (!id)
		redirect(`/auth/sign-in?callbackUrl=${encodeURIComponent(callbackPath)}`)
	return id
}
