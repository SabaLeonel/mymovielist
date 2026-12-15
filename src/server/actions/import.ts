"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import type { ActionResult } from "@/lib/library-types"
import { tmdb } from "@/tmdb/api"
import { db } from "@/server/db"
import { ensureFilm, mapLimit } from "@/server/library/films"
import { currentUserId } from "@/server/library/session"

const importFilm = z.object({
	name: z.string().min(1).max(500),
	year: z
		.string()
		.regex(/^\d{4}$/)
		.optional(),
	watched: z.boolean(),
	liked: z.boolean(),
	watchlist: z.boolean(),
	/** Half-star units */
	rating: z.number().int().min(1).max(10).nullable(),
	logs: z
		.array(
			z.object({
				watchedOn: z.iso.date(),
				rating: z.number().int().min(1).max(10).nullable(),
				rewatch: z.boolean(),
				review: z.string().max(20_000).nullable(),
			})
		)
		.max(200),
})

export type ImportFilm = z.infer<typeof importFilm>
export type ImportBatchResult = {
	matched: number
	logs: number
	unmatched: string[]
}

const normalise = (s: string) =>
	s
		.toLowerCase()
		.normalize("NFKD")
		.replace(/[̀-ͯ]/g, "")
		.replace(/&/g, "and")
		.replace(/[^a-z0-9]+/g, "")

/** Find the TMDB film for a Letterboxd (title, year) pair. */
async function resolve(name: string, year?: string) {
	const attempts = year
		? [{ query: name, year }, { query: name }]
		: [{ query: name }]
	for (const params of attempts) {
		const { results } = await tmdb.search.movies(params)
		if (!results.length) continue
		const exact = results.find(
			(m) =>
				(normalise(m.title) === normalise(name) ||
					normalise(m.original_title ?? "") === normalise(name)) &&
				(!year || m.release_date?.startsWith(year))
		)
		const nearYear =
			year &&
			results.find(
				(m) =>
					m.release_date &&
					Math.abs(Number(m.release_date.slice(0, 4)) - Number(year)) <= 1
			)
		const pick = exact ?? nearYear ?? (params.year ? results[0] : null)
		if (pick) return pick.id
	}
	return null
}

export async function importLetterboxdBatch(
	films: ImportFilm[]
): Promise<ActionResult<ImportBatchResult>> {
	const userId = await currentUserId()
	if (!userId) return { ok: false, error: "Sign in to import." }

	const parsed = z.array(importFilm).max(50).safeParse(films)
	if (!parsed.success)
		return {
			ok: false,
			error: "That file doesn't look like a Letterboxd export.",
		}

	const unmatched: string[] = []
	let matched = 0
	let logs = 0

	await mapLimit(parsed.data, 6, async (f) => {
		try {
			const id = await resolve(f.name, f.year)
			if (!id) {
				unmatched.push(f.year ? `${f.name} (${f.year})` : f.name)
				return
			}
			await ensureFilm(id)
			matched++

			const latestLog = f.logs.toSorted((a, b) =>
				b.watchedOn.localeCompare(a.watchedOn)
			)[0]
			const rating = f.rating ?? latestLog?.rating ?? null
			const watched = f.watched || f.logs.length > 0 || !!rating || f.liked

			if (watched || f.liked || rating) {
				const existing = await db.userFilm.findUnique({
					where: { userId_filmId: { userId, filmId: id } },
				})
				// Never downgrade what's already here; fill blanks and OR the flags.
				await db.userFilm.upsert({
					where: { userId_filmId: { userId, filmId: id } },
					create: { userId, filmId: id, watched, liked: f.liked, rating },
					update: {
						watched: watched || existing?.watched,
						liked: f.liked || existing?.liked,
						rating: rating ?? existing?.rating ?? null,
					},
				})
			}

			if (f.logs.length) {
				const existing = await db.log.findMany({
					where: { userId, filmId: id },
					select: { watchedOn: true },
				})
				const have = new Set(
					existing.map((l) => l.watchedOn.toISOString().slice(0, 10))
				)
				const fresh = f.logs.filter((l) => !have.has(l.watchedOn))
				if (fresh.length) {
					await db.log.createMany({
						data: fresh.map((l) => ({
							userId,
							filmId: id,
							watchedOn: new Date(l.watchedOn),
							rating: l.rating,
							rewatch: l.rewatch,
							review: l.review?.trim() || null,
							liked: f.liked && l === latestLog,
						})),
					})
					logs += fresh.length
				}
			}

			if (f.watchlist && !watched) {
				await db.watchlistItem.upsert({
					where: { userId_filmId: { userId, filmId: id } },
					create: { userId, filmId: id },
					update: {},
				})
			}
		} catch (error) {
			console.error("[import]", f.name, error)
			unmatched.push(f.year ? `${f.name} (${f.year})` : f.name)
		}
	})

	return { ok: true, data: { matched, logs, unmatched } }
}

/** Called once after the last batch so pages pick up the imported data. */
export async function finishImport() {
	for (const p of ["/diary", "/watchlist", "/lists", "/profile", "/"])
		revalidatePath(p)
}
