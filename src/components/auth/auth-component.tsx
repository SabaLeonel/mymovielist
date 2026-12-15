"use client"

import { useSession } from "next-auth/react"

import { SignIn } from "@/components/auth/sign-in"
import { SignOut } from "@/components/auth/sign-out"

export function AuthComponent() {
	const { status } = useSession()

	if (status === "authenticated") return <SignOut className="w-full" />
	if (status === "unauthenticated") return <SignIn className="w-full" />
	return null
}
