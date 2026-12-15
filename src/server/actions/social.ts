"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import type { ActionResult } from "@/lib/library-types"
import { db } from "@/server/db"
import { currentUserId } from "@/server/library/session"

const memberId = z.string().min(1).max(64)

async function asUser(
	fn: (userId: string) => Promise<void>
): Promise<ActionResult> {
	const userId = await currentUserId()
	if (!userId) return { ok: false, error: "Sign in to follow people." }
	try {
		await fn(userId)
		revalidatePath("/friends")
		revalidatePath("/u/[id]", "page")
		return { ok: true }
	} catch (error) {
		console.error("[social]", error)
		return { ok: false, error: "Something went wrong. Try again." }
	}
}

export async function follow(id: string) {
	return asUser(async (userId) => {
		memberId.parse(id)
		if (id === userId) throw new Error("Cannot follow yourself")
		await db.follow.upsert({
			where: {
				followerId_followingId: { followerId: userId, followingId: id },
			},
			create: { followerId: userId, followingId: id },
			update: {},
		})
	})
}

export async function unfollow(id: string) {
	return asUser(async (userId) => {
		memberId.parse(id)
		await db.follow.deleteMany({
			where: { followerId: userId, followingId: id },
		})
	})
}
