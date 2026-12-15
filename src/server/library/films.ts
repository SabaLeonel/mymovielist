import "server-only"

import { tmdb } from "@/tmdb/api"
import type { Credits } from "@/tmdb/models"
import { db } from "@/server/db"

const STALE_MS = 1000 * 60 * 60 * 24 * 30

/**
 * Makes sure the local Film cache has a row for a TMDB movie,
 * refreshing it when it is older than 30 days.
 */
export async function ensureFilm(id: number) {
	const existing = await db.film.findUnique({ where: { id } })
	if (
		existing &&
		existing.runtime !== null &&
		Date.now() - existing.updatedAt.getTime() < STALE_MS
	) {
		return existing
	}

	const movie = await tmdb.movie.detail<{ credits: Credits }>({
		id,
		append: "credits",
	})
	const data = {
		title: movie.title,
		posterPath: movie.poster_path ?? null,
		backdropPath: movie.backdrop_path ?? null,
		releaseDate: movie.release_date ? new Date(movie.release_date) : null,
		runtime: movie.runtime ?? 0,
		genres: movie.genres?.map((g) => g.name) ?? [],
		directors:
			movie.credits?.crew
				.filter((c) => c.job === "Director")
				.map((c) => c.name) ?? [],
		voteAverage: movie.vote_average ?? null,
	}

	return db.film.upsert({
		where: { id },
		create: { id, ...data },
		update: data,
	})
}

/** Run async work over items with bounded concurrency. */
export async function mapLimit<T, R>(
	items: T[],
	limit: number,
	fn: (item: T, i: number) => Promise<R>
) {
	const out: R[] = new Array(items.length)
	let next = 0
	const workers = Array.from(
		{ length: Math.min(limit, items.length) },
		async () => {
			while (next < items.length) {
				const i = next++
				out[i] = await fn(items[i], i)
			}
		}
	)
	await Promise.all(workers)
	return out
}
