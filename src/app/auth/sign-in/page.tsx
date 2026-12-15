import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { auth } from "@/server/auth"
import { authErrorMessage } from "@/server/auth/errors"
import { LoginForm } from "@/components/auth/login-form"

export const metadata: Metadata = { title: "Sign in" }

export default async function Page({
	searchParams,
}: PageProps<"/auth/sign-in">) {
	const { error, callbackUrl } = await searchParams
	const redirectTo =
		typeof callbackUrl === "string" &&
		callbackUrl.startsWith("/") &&
		!callbackUrl.startsWith("//")
			? callbackUrl
			: "/"

	const session = await auth()
	if (session?.user) redirect(redirectTo)

	return (
		<LoginForm initialError={authErrorMessage(error)} redirectTo={redirectTo} />
	)
}
