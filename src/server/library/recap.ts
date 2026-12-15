import "server-only"

import { cache } from "react"

import { db } from "@/server/db"

export const MONTH_NAMES = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December",
]
const DAY_NAMES = [
	"Sundays",
	"Mondays",
	"Tuesdays",
	"Wednesdays",
	"Thursdays",
	"Fridays",
	"Saturdays",
]

export type RecapFilm = {
	id: number
	title: string
	posterPath: string | null
	year: number | null
}

export type Badge = {
	id: string
	name: string
	description: string
	earned: boolean
	/** Progress toward the badge, 0–1. */
	progress: number
	/** Current count, capped at the goal. */
	value: number
	goal: number
	/** Optional context, e.g. the director closest to the goal. */
	note?: string
}

export type Recap = Awaited<ReturnType<typeof computeRecap>>

const yearRange = (year: number) => ({
	gte: new Date(`${year}-01-01`),
	lt: new Date(`${year + 1}-01-01`),
})

const toFilm = (f: {
	id: number
	title: string
	posterPath: string | null
	releaseDate: Date | null
}): RecapFilm => ({
	id: f.id,
	title: f.title,
	posterPath: f.posterPath,
	year: f.releaseDate?.getUTCFullYear() ?? null,
})

function rank(counts: Map<string, number>, n: number) {
	return [...counts.entries()]
		.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
		.slice(0, n)
		.map(([label, value]) => ({ label, value }))
}

const bump = (m: Map<string, number>, k: string, by = 1) =>
	m.set(k, (m.get(k) ?? 0) + by)

/** Longest run of consecutive calendar days with at least one log. */
function longestStreak(days: string[]) {
	const sorted = [...new Set(days)].sort()
	let best = 0
	let run = 0
	let prev = 0
	for (const d of sorted) {
		const t = Date.parse(d) / 86_400_000
		run = t - prev === 1 ? run + 1 : 1
		prev = t
		best = Math.max(best, run)
	}
	return best
}

async function computeRecap(userId: string, year: number) {
	const [logs, previousYearCount] = await Promise.all([
		db.log.findMany({
			where: { userId, watchedOn: yearRange(year) },
			orderBy: [{ watchedOn: "asc" }, { createdAt: "asc" }],
			include: { film: true },
		}),
		db.log.count({ where: { userId, watchedOn: yearRange(year - 1) } }),
	])

	const films = new Map(logs.map((l) => [l.film.id, l.film]))
	const minutes = logs.reduce((s, l) => s + (l.film.runtime ?? 0), 0)
	const rated = logs.filter((l) => l.rating)
	const avgRating = rated.length
		? rated.reduce((s, l) => s + l.rating!, 0) / rated.length / 2
		: null

	// Per film, the user's best rating of the year (a rewatch can change it).
	const bestRating = new Map<number, number>()
	for (const l of rated)
		bestRating.set(l.filmId, Math.max(bestRating.get(l.filmId) ?? 0, l.rating!))
	const liked = new Set(logs.filter((l) => l.liked).map((l) => l.filmId))

	const topRated = [...bestRating.entries()]
		.sort(
			(a, b) =>
				b[1] - a[1] ||
				Number(liked.has(b[0])) - Number(liked.has(a[0])) ||
				films.get(a[0])!.title.localeCompare(films.get(b[0])!.title)
		)
		.slice(0, 5)
		.map(([id, rating]) => ({ ...toFilm(films.get(id)!), rating }))

	const perMonth = MONTH_NAMES.map(
		(_, i) => logs.filter((l) => l.watchedOn.getUTCMonth() === i).length
	)
	const busiestMonthIndex = perMonth.indexOf(Math.max(...perMonth))
	const perWeekday = DAY_NAMES.map(
		(_, i) => logs.filter((l) => l.watchedOn.getUTCDay() === i).length
	)
	const favouriteDay = DAY_NAMES[perWeekday.indexOf(Math.max(...perWeekday))]!

	const perDay = new Map<string, number>()
	for (const l of logs) bump(perDay, l.watchedOn.toISOString().slice(0, 10))
	const [biggestDay, biggestDayCount] = [...perDay.entries()].sort(
		(a, b) => b[1] - a[1] || a[0].localeCompare(b[0])
	)[0] ?? [null, 0]
	const streak = longestStreak([...perDay.keys()])

	const genres = new Map<string, number>()
	const directors = new Map<string, number>()
	const decades = new Map<string, number>()
	for (const film of films.values()) {
		for (const g of film.genres) bump(genres, g)
		for (const d of film.directors) bump(directors, d)
		const y = film.releaseDate?.getUTCFullYear()
		if (y) bump(decades, `${Math.floor(y / 10) * 10}s`)
	}

	const byRelease = [...films.values()]
		.filter((f) => f.releaseDate)
		.sort((a, b) => a.releaseDate!.getTime() - b.releaseDate!.getTime())
	const byRuntime = [...films.values()]
		.filter((f) => f.runtime)
		.sort((a, b) => a.runtime! - b.runtime!)

	// Where the user's rating is furthest from the TMDB crowd (both on a 0–10 scale).
	const takes = [...bestRating.entries()]
		.map(([id, rating]) => {
			const film = films.get(id)!
			return film.voteAverage
				? { film, rating, gap: rating - film.voteAverage }
				: null
		})
		.filter((t) => t !== null)
	const hotTake = takes.length
		? takes.reduce((a, b) => (b.gap > a.gap ? b : a))
		: null
	const coldTake = takes.length
		? takes.reduce((a, b) => (b.gap < a.gap ? b : a))
		: null
	const averageGap = takes.length
		? takes.reduce((s, t) => s + t.gap, 0) / takes.length
		: null

	const releasedThisYear = byRelease.filter(
		(f) => f.releaseDate!.getUTCFullYear() === year
	).length
	const rewatches = logs.filter((l) => l.rewatch).length
	const reviews = logs.filter((l) => l.review?.trim()).length
	const topDirector = rank(directors, 1)[0]

	const badge = (
		id: string,
		name: string,
		description: string,
		value: number,
		goal: number,
		note?: string
	): Badge => ({
		id,
		name,
		description,
		earned: value >= goal,
		progress: Math.min(1, value / goal),
		value: Math.min(value, goal),
		goal,
		note,
	})

	const badges = [
		badge(
			"century",
			"Century club",
			"Log 100 films in a year",
			logs.length,
			100
		),
		badge(
			"marathon",
			"Marathoner",
			"Watch 3 films in a single day",
			biggestDayCount,
			3
		),
		badge("streak", "On a roll", "Log films 7 days in a row", streak, 7),
		badge(
			"time-traveller",
			"Time traveller",
			"Watch films from 6 different decades",
			decades.size,
			6
		),
		badge("critic", "Critic", "Write 12 reviews", reviews, 12),
		badge(
			"auteur",
			"Auteurist",
			"Watch 5 films by the same director",
			topDirector?.value ?? 0,
			5,
			topDirector?.label
		),
		badge(
			"explorer",
			"Genre explorer",
			"Watch films from 10 genres",
			genres.size,
			10
		),
		badge(
			"in-theatres",
			"Up to date",
			`Watch 20 films released in ${year}`,
			releasedThisYear,
			20
		),
	]

	const first = logs[0]
	const last = logs.at(-1)

	return {
		year,
		entries: logs.length,
		films: films.size,
		rewatches,
		reviews,
		liked: liked.size,
		minutes,
		hours: Math.round(minutes / 60),
		avgRating,
		ratedCount: rated.length,
		previousYearCount,
		perMonth,
		busiestMonth:
			logs.length > 0
				? {
						name: MONTH_NAMES[busiestMonthIndex]!,
						count: perMonth[busiestMonthIndex]!,
					}
				: null,
		favouriteDay: logs.length > 0 ? favouriteDay : null,
		biggestDay: biggestDay
			? { date: biggestDay, count: biggestDayCount }
			: null,
		streak,
		topRated,
		topGenres: rank(genres, 6),
		topDirectors: rank(directors, 6),
		decades: [...decades.entries()]
			.sort((a, b) => a[0].localeCompare(b[0]))
			.map(([label, value]) => ({ label, value })),
		oldest: byRelease[0] ? toFilm(byRelease[0]) : null,
		newest: byRelease.at(-1) ? toFilm(byRelease.at(-1)!) : null,
		longest: byRuntime.at(-1)
			? { ...toFilm(byRuntime.at(-1)!), runtime: byRuntime.at(-1)!.runtime! }
			: null,
		shortest: byRuntime[0]
			? { ...toFilm(byRuntime[0]), runtime: byRuntime[0].runtime! }
			: null,
		first: first ? toFilm(first.film) : null,
		last: last ? toFilm(last.film) : null,
		hotTake:
			hotTake && hotTake.gap > 0
				? {
						...toFilm(hotTake.film),
						rating: hotTake.rating,
						crowd: hotTake.film.voteAverage!,
					}
				: null,
		coldTake:
			coldTake && coldTake.gap < 0
				? {
						...toFilm(coldTake.film),
						rating: coldTake.rating,
						crowd: coldTake.film.voteAverage!,
					}
				: null,
		averageGap,
		badges,
	}
}

/** Everything the year-in-review page and its share card show. */
export const getRecap = cache(computeRecap)

/** A light label for how the user rates compared with the crowd. */
export function criticType(averageGap: number | null) {
	if (averageGap === null) return null
	if (averageGap >= 0.75) return "The Enthusiast"
	if (averageGap <= -0.75) return "The Tough Critic"
	return "In Sync with the Crowd"
}
