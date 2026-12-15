import "server-only"

import { cache } from "react"

import { db } from "@/server/db"

/** Public face of a member: never includes their email. */
export type Member = { id: string; name: string | null; image: string | null }

const memberSelect = { id: true, name: true, image: true } as const

/** Below this many films rated in common, a score would mostly be noise. */
export const MIN_SHARED = 3

/** Prior weight pulling small samples toward a neutral 50%. */
const SHRINK = 5

export type Compatibility = {
	/** 0–100, or null with fewer than MIN_SHARED films rated in common. */
	score: number | null
	label: string | null
	shared: number
}

export function compatibilityLabel(score: number) {
	if (score >= 85) return "Film soulmates"
	if (score >= 70) return "Kindred spirits"
	if (score >= 55) return "Often agree"
	if (score >= 40) return "Friendly rivals"
	return "Opposites attract"
}

/**
 * Agreement on films both people rated, per film: 1 for the same rating, down
 * to 0 at 2½★ apart or more (ratings are 1–10 half-star units). Averaged, then
 * shrunk toward 50% when few films overlap.
 */
export function scoreRatings(pairs: [number, number][]): Compatibility {
	const shared = pairs.length
	if (shared < MIN_SHARED) return { score: null, label: null, shared }
	const agreement =
		pairs.reduce((s, [a, b]) => s + Math.max(0, 1 - Math.abs(a - b) / 5), 0) /
		shared
	const score = Math.round(
		(shared * agreement * 100 + SHRINK * 50) / (shared + SHRINK)
	)
	return { score, label: compatibilityLabel(score), shared }
}

const ratingsOf = cache(async (userId: string) => {
	const rows = await db.userFilm.findMany({
		where: { userId, rating: { not: null } },
		select: { filmId: true, rating: true },
	})
	return new Map(rows.map((r) => [r.filmId, r.rating!]))
})

export async function getCompatibility(a: string, b: string) {
	const [ra, rb] = await Promise.all([ratingsOf(a), ratingsOf(b)])
	const pairs: [number, number][] = []
	for (const [filmId, rating] of ra) {
		const other = rb.get(filmId)
		if (other) pairs.push([rating, other])
	}
	return scoreRatings(pairs)
}

export const getMember = cache((id: string) =>
	db.user.findUnique({ where: { id }, select: memberSelect })
)

export function isFollowing(followerId: string, followingId: string) {
	return db.follow
		.count({ where: { followerId, followingId } })
		.then((n) => n > 0)
}

/** People the user follows and people following them, each with a match score. */
export async function getFriends(userId: string) {
	const [following, followers] = await Promise.all([
		db.follow.findMany({
			where: { followerId: userId },
			orderBy: { createdAt: "desc" },
			select: { following: { select: memberSelect } },
		}),
		db.follow.findMany({
			where: { followingId: userId },
			orderBy: { createdAt: "desc" },
			select: { follower: { select: memberSelect } },
		}),
	])
	const followingIds = new Set(following.map((f) => f.following.id))
	const withScore = (m: Member) =>
		getCompatibility(userId, m.id).then((c) => ({
			...m,
			compatibility: c,
			followed: followingIds.has(m.id),
		}))

	return {
		following: (
			await Promise.all(following.map((f) => withScore(f.following)))
		).sort(
			(a, b) => (b.compatibility.score ?? -1) - (a.compatibility.score ?? -1)
		),
		followers: await Promise.all(followers.map((f) => withScore(f.follower))),
	}
}

/** Find members by name, or by their exact email address (never shown back). */
export function searchMembers(userId: string, q: string) {
	const query = q.trim()
	if (query.length < 2) return Promise.resolve([] as Member[])
	return db.user.findMany({
		where: {
			id: { not: userId },
			OR: [
				{ name: { contains: query, mode: "insensitive" } },
				{ email: { equals: query, mode: "insensitive" } },
			],
		},
		select: memberSelect,
		orderBy: { name: "asc" },
		take: 12,
	})
}

/** What a friend's profile shows, compared with the viewer's own library. */
export async function getFriendProfile(viewerId: string, memberId: string) {
	const [films, favorites, mine, compatibility, followers, following] =
		await Promise.all([
			db.userFilm.findMany({
				where: { userId: memberId, watched: true },
				include: { film: true },
			}),
			db.favorite.findMany({
				where: { userId: memberId },
				orderBy: { position: "asc" },
				include: { film: true },
			}),
			db.userFilm.findMany({
				where: { userId: viewerId },
				select: { filmId: true, watched: true, rating: true },
			}),
			getCompatibility(viewerId, memberId),
			db.follow.count({ where: { followingId: memberId } }),
			db.follow.count({ where: { followerId: memberId } }),
		])

	const myFilms = new Map(mine.map((m) => [m.filmId, m]))
	const rated = films.filter((f) => f.rating)
	const minutes = films.reduce((s, f) => s + (f.film.runtime ?? 0), 0)

	const toFilm = (f: (typeof films)[number]["film"]) => ({
		id: f.id,
		title: f.title,
		posterPath: f.posterPath,
		year: f.releaseDate?.getUTCFullYear() ?? null,
	})

	// Their best-loved films the viewer hasn't seen yet.
	const recommendations = films
		.filter((f) => (f.rating ?? 0) >= 8 && !myFilms.get(f.filmId)?.watched)
		.sort(
			(a, b) =>
				b.rating! - a.rating! ||
				Number(b.liked) - Number(a.liked) ||
				(b.film.voteAverage ?? 0) - (a.film.voteAverage ?? 0)
		)
		.slice(0, 10)
		.map((f) => ({ ...toFilm(f.film), rating: f.rating! }))

	// Films both rated, by how far apart the two ratings are.
	const both = rated
		.map((f) => {
			const my = myFilms.get(f.filmId)?.rating
			return my
				? {
						...toFilm(f.film),
						theirs: f.rating!,
						mine: my,
						gap: Math.abs(f.rating! - my),
					}
				: null
		})
		.filter((x) => x !== null)

	const disagreements = both
		.filter((x) => x.gap >= 3)
		.sort((a, b) => b.gap - a.gap || a.title.localeCompare(b.title))
		.slice(0, 4)
	const agreements = both
		.filter((x) => x.gap === 0 && x.mine >= 8)
		.sort((a, b) => b.mine - a.mine || a.title.localeCompare(b.title))
		.slice(0, 4)

	return {
		stats: {
			films: films.length,
			hours: Math.round(minutes / 60),
			avgRating: rated.length
				? rated.reduce((s, f) => s + f.rating!, 0) / rated.length / 2
				: null,
			followers,
			following,
		},
		favorites: favorites.map((f) => toFilm(f.film)),
		compatibility,
		recommendations,
		disagreements,
		agreements,
	}
}
