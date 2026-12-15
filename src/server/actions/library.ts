"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import type { ActionResult } from "@/lib/library-types"
import { db } from "@/server/db"
import { ensureFilm } from "@/server/library/films"
import { currentUserId } from "@/server/library/session"

const filmId = z.number().int().positive()
const ratingUnits = z.number().int().min(1).max(10).nullable()

async function withUser<T>(
	fn: (userId: string) => Promise<T>
): Promise<ActionResult<T>> {
	const userId = await currentUserId()
	if (!userId) return { ok: false, error: "Sign in to keep track of films." }
	try {
		return { ok: true, data: await fn(userId) }
	} catch (error) {
		console.error("[library]", error)
		return {
			ok: false,
			error:
				error instanceof UserError
					? error.message
					: "Something went wrong. Try again.",
		}
	}
}

class UserError extends Error {}

function refreshLibrary() {
	for (const path of ["/diary", "/watchlist", "/lists", "/profile", "/"])
		revalidatePath(path)
}

async function upsertUserFilm(
	userId: string,
	id: number,
	data: Partial<{ watched: boolean; liked: boolean; rating: number | null }>
) {
	await ensureFilm(id)
	return db.userFilm.upsert({
		where: { userId_filmId: { userId, filmId: id } },
		create: { userId, filmId: id, watched: false, liked: false, ...data },
		update: data,
	})
}

/* ─── Watched / liked / rating / watchlist ─────────────────────────────── */

export async function setWatched(id: number, watched: boolean) {
	return withUser(async (userId) => {
		filmId.parse(id)
		if (!watched) {
			const logs = await db.log.count({ where: { userId, filmId: id } })
			if (logs > 0)
				throw new UserError(
					"This film has diary entries. Delete them first to un-watch it."
				)
		}
		await upsertUserFilm(
			userId,
			id,
			watched ? { watched } : { watched, rating: null, liked: false }
		)
		if (watched)
			await db.watchlistItem.deleteMany({ where: { userId, filmId: id } })
		refreshLibrary()
	})
}

export async function setLiked(id: number, liked: boolean) {
	return withUser(async (userId) => {
		filmId.parse(id)
		await upsertUserFilm(
			userId,
			id,
			liked ? { liked, watched: true } : { liked }
		)
		if (liked)
			await db.watchlistItem.deleteMany({ where: { userId, filmId: id } })
		refreshLibrary()
	})
}

export async function setRating(id: number, rating: number | null) {
	return withUser(async (userId) => {
		filmId.parse(id)
		ratingUnits.parse(rating)
		await upsertUserFilm(
			userId,
			id,
			rating ? { rating, watched: true } : { rating: null }
		)
		if (rating)
			await db.watchlistItem.deleteMany({ where: { userId, filmId: id } })
		refreshLibrary()
	})
}

export async function setWatchlist(id: number, on: boolean) {
	return withUser(async (userId) => {
		filmId.parse(id)
		if (on) {
			await ensureFilm(id)
			await db.watchlistItem.upsert({
				where: { userId_filmId: { userId, filmId: id } },
				create: { userId, filmId: id },
				update: {},
			})
		} else {
			await db.watchlistItem.deleteMany({ where: { userId, filmId: id } })
		}
		refreshLibrary()
	})
}

/* ─── Diary ─────────────────────────────────────────────────────────────── */

const logInput = z.object({
	id: z.string().optional(),
	filmId,
	watchedOn: z.iso.date(),
	rating: ratingUnits,
	liked: z.boolean(),
	rewatch: z.boolean(),
	review: z.string().max(20_000).optional(),
	spoilers: z.boolean().default(false),
})

export type LogInput = z.input<typeof logInput>

export async function saveLog(input: LogInput) {
	return withUser(async (userId) => {
		const data = logInput.parse(input)
		const review = data.review?.trim() || null
		const fields = {
			watchedOn: new Date(data.watchedOn),
			rating: data.rating,
			liked: data.liked,
			rewatch: data.rewatch,
			review,
			spoilers: data.spoilers,
		}

		await ensureFilm(data.filmId)
		const log = data.id
			? await db.log.update({ where: { id: data.id, userId }, data: fields })
			: await db.log.create({
					data: { userId, filmId: data.filmId, ...fields },
				})

		// The film's current state follows the most recent diary entry.
		const latest = await db.log.findFirst({
			where: { userId, filmId: data.filmId },
			orderBy: [{ watchedOn: "desc" }, { createdAt: "desc" }],
		})
		await upsertUserFilm(userId, data.filmId, {
			watched: true,
			...(latest?.id === log.id
				? { rating: data.rating, liked: data.liked }
				: {}),
		})
		await db.watchlistItem.deleteMany({
			where: { userId, filmId: data.filmId },
		})
		refreshLibrary()
		revalidatePath(`/movie/${data.filmId}`)
		return { id: log.id }
	})
}

export async function deleteLog(id: string) {
	return withUser(async (userId) => {
		const log = await db.log.delete({ where: { id, userId } })
		refreshLibrary()
		revalidatePath(`/movie/${log.filmId}`)
	})
}

/* ─── Lists ─────────────────────────────────────────────────────────────── */

const listInput = z.object({
	title: z.string().trim().min(1, "Give the list a name.").max(120),
	description: z.string().trim().max(2000).optional(),
	ranked: z.boolean().default(false),
	isPublic: z.boolean().default(true),
})

export async function createList(
	input: z.input<typeof listInput> & { filmIds?: number[] }
) {
	return withUser(async (userId) => {
		const data = listInput.parse(input)
		const filmIds = (input.filmIds ?? []).map((id) => filmId.parse(id))
		for (const id of filmIds) await ensureFilm(id)
		const list = await db.list.create({
			data: {
				userId,
				...data,
				description: data.description || null,
				items: {
					create: filmIds.map((id, position) => ({ filmId: id, position })),
				},
			},
		})
		refreshLibrary()
		return { id: list.id, title: list.title }
	})
}

export async function updateList(id: string, input: z.input<typeof listInput>) {
	return withUser(async (userId) => {
		const data = listInput.parse(input)
		await db.list.update({
			where: { id, userId },
			data: { ...data, description: data.description || null },
		})
		refreshLibrary()
		revalidatePath(`/lists/${id}`)
	})
}

export async function deleteList(id: string) {
	return withUser(async (userId) => {
		await db.list.delete({ where: { id, userId } })
		refreshLibrary()
	})
}

async function ownList(userId: string, listId: string) {
	const list = await db.list.findFirst({
		where: { id: listId, userId },
		select: { id: true },
	})
	if (!list) throw new UserError("List not found.")
}

export async function setInList(listId: string, id: number, on: boolean) {
	return withUser(async (userId) => {
		filmId.parse(id)
		await ownList(userId, listId)
		if (on) {
			await ensureFilm(id)
			const last = await db.listItem.aggregate({
				where: { listId },
				_max: { position: true },
			})
			await db.listItem.upsert({
				where: { listId_filmId: { listId, filmId: id } },
				create: {
					listId,
					filmId: id,
					position: (last._max.position ?? -1) + 1,
				},
				update: {},
			})
		} else {
			await db.listItem.deleteMany({ where: { listId, filmId: id } })
		}
		await db.list.update({
			where: { id: listId },
			data: { updatedAt: new Date() },
		})
		refreshLibrary()
		revalidatePath(`/lists/${listId}`)
	})
}

export async function reorderList(listId: string, filmIds: number[]) {
	return withUser(async (userId) => {
		await ownList(userId, listId)
		await db.$transaction(
			filmIds.map((id, position) =>
				db.listItem.update({
					where: { listId_filmId: { listId, filmId: id } },
					data: { position },
				})
			)
		)
		await db.list.update({
			where: { id: listId },
			data: { updatedAt: new Date() },
		})
		revalidatePath(`/lists/${listId}`)
		revalidatePath("/lists")
	})
}

/* ─── Favourites & preferences ──────────────────────────────────────────── */

export async function setFavorite(position: number, id: number | null) {
	return withUser(async (userId) => {
		z.number().int().min(0).max(3).parse(position)
		await db.favorite.deleteMany({ where: { userId, position } })
		if (id !== null) {
			filmId.parse(id)
			await ensureFilm(id)
			await db.favorite.deleteMany({ where: { userId, filmId: id } })
			await db.favorite.create({ data: { userId, position, filmId: id } })
		}
		refreshLibrary()
	})
}

const prefsInput = z.object({
	region: z.string().length(2).toUpperCase(),
	streamingProviders: z.array(z.number().int().positive()).max(60),
})

export async function updatePreferences(input: z.input<typeof prefsInput>) {
	return withUser(async (userId) => {
		const data = prefsInput.parse(input)
		await db.user.update({ where: { id: userId }, data })
		revalidatePath("/settings")
		revalidatePath("/watchlist")
	})
}
