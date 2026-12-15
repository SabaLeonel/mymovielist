import "server-only"

import { cache } from "react"

import type { LibrarySnapshot } from "@/lib/library-types"
import { db } from "@/server/db"

export const getLibrarySnapshot = cache(
	async (userId: string): Promise<LibrarySnapshot> => {
		const [films, watchlist, favorites, lists] = await Promise.all([
			db.userFilm.findMany({
				where: { userId },
				select: { filmId: true, watched: true, liked: true, rating: true },
			}),
			db.watchlistItem.findMany({
				where: { userId },
				select: { filmId: true },
			}),
			db.favorite.findMany({ where: { userId }, orderBy: { position: "asc" } }),
			db.list.findMany({
				where: { userId },
				orderBy: { updatedAt: "desc" },
				select: { id: true, title: true, items: { select: { filmId: true } } },
			}),
		])

		const favs: (number | null)[] = [null, null, null, null]
		for (const f of favorites) if (f.position < 4) favs[f.position] = f.filmId

		return {
			watched: films.filter((f) => f.watched).map((f) => f.filmId),
			liked: films.filter((f) => f.liked).map((f) => f.filmId),
			watchlist: watchlist.map((w) => w.filmId),
			ratings: Object.fromEntries(
				films.filter((f) => f.rating).map((f) => [f.filmId, f.rating!])
			),
			favorites: favs,
			lists: lists.map((l) => ({
				id: l.id,
				title: l.title,
				filmIds: l.items.map((i) => i.filmId),
			})),
		}
	}
)

export const getUserPrefs = cache(async (userId: string) => {
	const user = await db.user.findUnique({
		where: { id: userId },
		select: {
			region: true,
			streamingProviders: true,
			name: true,
			email: true,
			image: true,
		},
	})
	return (
		user ?? {
			region: "US",
			streamingProviders: [] as number[],
			name: null,
			email: null,
			image: null,
		}
	)
})

export function getDiary(userId: string, year?: number) {
	return db.log.findMany({
		where: {
			userId,
			...(year
				? {
						watchedOn: {
							gte: new Date(`${year}-01-01`),
							lt: new Date(`${year + 1}-01-01`),
						},
					}
				: {}),
		},
		orderBy: [{ watchedOn: "desc" }, { createdAt: "desc" }],
		include: { film: true },
	})
}

export async function getDiaryYears(userId: string) {
	const rows = await db.$queryRaw<{ y: number }[]>`
		SELECT DISTINCT EXTRACT(YEAR FROM "watchedOn")::int AS y FROM "Log" WHERE "userId" = ${userId} ORDER BY y DESC`
	return rows.map((r) => r.y)
}

export function getFilmLogs(userId: string, filmId: number) {
	return db.log.findMany({
		where: { userId, filmId },
		orderBy: { watchedOn: "desc" },
	})
}

export function getWatchlist(userId: string) {
	return db.watchlistItem.findMany({
		where: { userId },
		orderBy: { addedAt: "desc" },
		include: { film: true },
	})
}

export function getLists(userId: string) {
	return db.list.findMany({
		where: { userId },
		orderBy: { updatedAt: "desc" },
		include: {
			items: { orderBy: { position: "asc" }, take: 5, include: { film: true } },
			_count: { select: { items: true } },
		},
	})
}

export function getList(id: string) {
	return db.list.findUnique({
		where: { id },
		include: {
			items: { orderBy: { position: "asc" }, include: { film: true } },
			user: { select: { id: true, name: true } },
		},
	})
}

export function getFavorites(userId: string) {
	return db.favorite.findMany({
		where: { userId },
		orderBy: { position: "asc" },
		include: { film: true },
	})
}

export function getWatchedFilms(userId: string) {
	return db.userFilm.findMany({
		where: { userId, watched: true },
		include: { film: true },
	})
}
