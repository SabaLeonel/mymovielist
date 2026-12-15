import "server-only"

import { cache } from "react"

import type { Movie } from "@/tmdb/models"
import { tmdb } from "@/tmdb/api"
import { db } from "@/server/db"

/**
 * "For you": blend TMDB recommendations for the user's best-loved films,
 * weighted by how much they loved each seed, minus anything already seen or queued.
 */
export const getForYou = cache(async (userId: string) => {
	const seeds = await db.userFilm.findMany({
		where: { userId, OR: [{ liked: true }, { rating: { gte: 8 } }] },
		orderBy: [
			{ rating: { sort: "desc", nulls: "last" } },
			{ updatedAt: "desc" },
		],
		take: 6,
		select: {
			filmId: true,
			rating: true,
			liked: true,
			film: { select: { title: true } },
		},
	})
	if (seeds.length === 0) return null

	const [seen, queued] = await Promise.all([
		db.userFilm.findMany({
			where: { userId, watched: true },
			select: { filmId: true },
		}),
		db.watchlistItem.findMany({ where: { userId }, select: { filmId: true } }),
	])
	const exclude = new Set([...seen, ...queued].map((f) => f.filmId))

	const pages = await Promise.all(
		seeds.map((s) =>
			tmdb.movie
				.recommendations({ id: String(s.filmId), page: "1" })
				.catch(() => ({ results: [] as Movie[] }))
		)
	)

	const scored = new Map<number, { movie: Movie; score: number }>()
	pages.forEach((page, i) => {
		const weight = (seeds[i].rating ?? 7) / 10 + (seeds[i].liked ? 0.3 : 0)
		page.results.forEach((movie, rank) => {
			if (exclude.has(movie.id) || !movie.poster_path) return
			const entry = scored.get(movie.id) ?? { movie, score: 0 }
			entry.score += weight * (1 - rank / 40)
			scored.set(movie.id, entry)
		})
	})

	const items = [...scored.values()]
		.sort((a, b) => b.score - a.score)
		.slice(0, 20)
		.map((e) => ({ ...e.movie, media_type: "movie" as const }))

	return { items, because: seeds.slice(0, 3).map((s) => s.film.title) }
})
