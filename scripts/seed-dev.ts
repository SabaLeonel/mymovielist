/**
 * Fills a LOCAL database with random diary entries for one account, so the
 * year-in-review and stats pages have something to show.
 *
 *   node scripts/seed-dev.ts you@example.com
 *
 * Reads DATABASE_URL from .env.development.local and the TMDB token from
 * .env.local. Refuses to run against any database that isn't on localhost.
 * Re-running replaces that user's diary, films, favourites and watchlist,
 * and recreates four friends (Maya, Tom, Ines, Sam @example.test).
 */
import { config as loadEnv } from "dotenv"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "@prisma/client"

loadEnv({ path: ".env.development.local", quiet: true })
loadEnv({ path: ".env.local", override: false, quiet: true })

const email = process.argv[2]
if (!email) throw new Error("Usage: node scripts/seed-dev.ts <email>")

const url = process.env.DATABASE_URL ?? ""
const host = new URL(url).hostname
if (!["localhost", "127.0.0.1", "::1"].includes(host))
	throw new Error(`Refusing to seed a non-local database (${host}).`)

const token = process.env.AUTH_TMDB_SECRET
if (!token) throw new Error("AUTH_TMDB_SECRET is missing from .env.local")

const db = new PrismaClient({
	adapter: new PrismaPg({ connectionString: url }),
})

async function tmdb<T>(path: string) {
	const res = await fetch(`https://api.themoviedb.org/3${path}`, {
		headers: { Authorization: `Bearer ${token}` },
	})
	if (!res.ok) throw new Error(`TMDB ${path}: ${res.status}`)
	return (await res.json()) as T
}

const rand = (n: number) => Math.floor(Math.random() * n)
const pick = <T>(xs: T[]) => xs[rand(xs.length)]!
const shuffle = <T>(xs: T[]) => {
	const a = [...xs]
	for (let i = a.length - 1; i > 0; i--) {
		const j = rand(i + 1)
		;[a[i], a[j]] = [a[j]!, a[i]!]
	}
	return a
}
const day = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d))

const REVIEWS = [
	"Better than I remembered.",
	"The last act completely won me over.",
	"Gorgeous to look at, a bit hollow inside.",
	"Instant favourite. The score!",
	"Way too long, but that ending.",
	"Not for me, and that's fine.",
	"Watched with friends, loud and fun.",
	"A quiet masterpiece.",
]

/** Half-star rating, skewed toward 3–4.5★ like real diaries. */
const randomRating = () => pick([4, 5, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9, 10, 3, 2])

async function loadFilms(count: number) {
	const lists = ["top_rated", "popular", "now_playing"]
	const ids = new Set<number>()
	for (const list of lists)
		for (const page of [1, 2, 3, 4, 5]) {
			const r = await tmdb<{ results: { id: number }[] }>(
				`/movie/${list}?page=${page}`
			)
			r.results.forEach((m) => ids.add(m.id))
		}

	const chosen = shuffle([...ids]).slice(0, count)
	const films = []
	for (let i = 0; i < chosen.length; i += 8) {
		const batch = await Promise.all(
			chosen.slice(i, i + 8).map((id) =>
				tmdb<{
					id: number
					title: string
					poster_path: string | null
					backdrop_path: string | null
					release_date: string
					runtime: number | null
					vote_average: number
					genres: { name: string }[]
					credits: { crew: { job: string; name: string }[] }
				}>(`/movie/${id}?append_to_response=credits`)
			)
		)
		films.push(...batch)
		process.stdout.write(`\rFetched ${films.length}/${chosen.length} films`)
	}
	process.stdout.write("\n")

	for (const m of films) {
		const data = {
			title: m.title,
			posterPath: m.poster_path,
			backdropPath: m.backdrop_path,
			releaseDate: m.release_date ? new Date(m.release_date) : null,
			runtime: m.runtime ?? 0,
			genres: m.genres.map((g) => g.name),
			directors: m.credits.crew
				.filter((c) => c.job === "Director")
				.map((c) => c.name),
			voteAverage: m.vote_average,
		}
		await db.film.upsert({
			where: { id: m.id },
			create: { id: m.id, ...data },
			update: data,
		})
	}
	return films.map((f) => f.id)
}

/** Random dates through `year`, plus a 3-film day and a 9-day streak. */
function datesFor(year: number, count: number, until: Date) {
	const end = Math.min(until.getTime(), day(year, 11, 31).getTime())
	const start = day(year, 0, 1).getTime()
	const span = Math.floor((end - start) / 86_400_000)
	const dates = Array.from(
		{ length: count - 12 },
		() => new Date(start + rand(span + 1) * 86_400_000)
	)
	const marathon = new Date(start + rand(span - 10) * 86_400_000)
	dates.push(marathon, marathon, marathon)
	const streakStart = start + rand(span - 10) * 86_400_000
	for (let d = 0; d < 9; d++) dates.push(new Date(streakStart + d * 86_400_000))
	return dates.sort((a, b) => a.getTime() - b.getTime())
}

async function main() {
	const today = new Date()
	const thisYear = today.getUTCFullYear()

	const user = await db.user.upsert({
		where: { email },
		create: { email, name: email.split("@")[0], emailVerified: today },
		update: {},
	})
	await db.$transaction([
		db.log.deleteMany({ where: { userId: user.id } }),
		db.userFilm.deleteMany({ where: { userId: user.id } }),
		db.favorite.deleteMany({ where: { userId: user.id } }),
		db.watchlistItem.deleteMany({ where: { userId: user.id } }),
	])

	const filmIds = await loadFilms(190)
	const plan = [
		{ year: thisYear, count: 130 },
		{ year: thisYear - 1, count: 70 },
	]

	const pool = shuffle(filmIds)
	const watchlistIds = pool.splice(0, 20)
	const seen = new Map<number, { rating: number | null; liked: boolean }>()
	const logs = []

	for (const { year, count } of plan.reverse()) {
		for (const watchedOn of datesFor(year, count, today)) {
			// ~10% rewatches of something already seen, otherwise a new film.
			const rewatch = seen.size > 10 && Math.random() < 0.1
			const filmId = rewatch
				? pick([...seen.keys()])
				: (pool.pop() ?? pick(filmIds))
			const rating = Math.random() < 0.9 ? randomRating() : null
			const liked = (rating ?? 0) >= 8 && Math.random() < 0.7
			const review = Math.random() < 0.18 ? pick(REVIEWS) : null
			logs.push({
				userId: user.id,
				filmId,
				watchedOn,
				rating,
				liked,
				rewatch,
				review,
			})
			seen.set(filmId, { rating, liked })
		}
	}

	await db.log.createMany({ data: logs })
	await db.userFilm.createMany({
		data: [...seen].map(([filmId, s]) => ({
			userId: user.id,
			filmId,
			watched: true,
			rating: s.rating,
			liked: s.liked,
		})),
	})
	await db.watchlistItem.createMany({
		data: watchlistIds.map((filmId) => ({ userId: user.id, filmId })),
	})
	const favs = [...seen]
		.filter(([, s]) => s.rating === 10)
		.slice(0, 4)
		.map(([filmId], position) => ({ userId: user.id, filmId, position }))
	await db.favorite.createMany({ data: favs })

	// Friends with different degrees of taste overlap, to exercise the
	// compatibility score. Their ratings derive from the user's own.
	const unseen = filmIds.filter((id) => !seen.has(id))
	const clamp = (n: number) => Math.min(10, Math.max(1, Math.round(n)))
	const friends = [
		{
			name: "Maya",
			overlap: 0.7,
			rate: (r: number) => r + rand(3) - 1,
			mutual: true,
			followed: true,
		},
		{
			name: "Tom",
			overlap: 0.5,
			rate: (r: number) => r + rand(7) - 3,
			mutual: false,
			followed: true,
		},
		{
			name: "Ines",
			overlap: 0.5,
			rate: (r: number) => 11 - r + rand(3) - 1,
			mutual: true,
			followed: false,
		},
		{
			name: "Sam",
			overlap: 0.02,
			rate: (r: number) => r,
			mutual: false,
			followed: false,
		},
	]
	for (const f of friends) {
		const friendEmail = `${f.name.toLowerCase()}@example.test`
		const friend = await db.user.upsert({
			where: { email: friendEmail },
			create: { email: friendEmail, name: f.name, emailVerified: today },
			update: { name: f.name },
		})
		await db.$transaction([
			db.log.deleteMany({ where: { userId: friend.id } }),
			db.userFilm.deleteMany({ where: { userId: friend.id } }),
			db.favorite.deleteMany({ where: { userId: friend.id } }),
			db.follow.deleteMany({
				where: { OR: [{ followerId: friend.id }, { followingId: friend.id }] },
			}),
		])

		const rated = new Map<number, number>()
		for (const [filmId, s] of seen)
			if (s.rating && Math.random() < f.overlap)
				rated.set(filmId, clamp(f.rate(s.rating)))
		for (const filmId of shuffle(unseen).slice(0, 12))
			rated.set(filmId, pick([6, 7, 8, 8, 9, 10, 10]))

		await db.userFilm.createMany({
			data: [...rated].map(([filmId, rating]) => ({
				userId: friend.id,
				filmId,
				watched: true,
				rating,
				liked: rating >= 9,
			})),
		})
		await db.log.createMany({
			data: [...rated].map(([filmId, rating]) => ({
				userId: friend.id,
				filmId,
				rating,
				liked: rating >= 9,
				watchedOn: datesFor(thisYear, 13, today)[rand(13)]!,
			})),
		})
		await db.favorite.createMany({
			data: [...rated]
				.filter(([, r]) => r === 10)
				.slice(0, 4)
				.map(([filmId], position) => ({ userId: friend.id, filmId, position })),
		})
		if (f.followed)
			await db.follow.create({
				data: { followerId: user.id, followingId: friend.id },
			})
		if (f.mutual)
			await db.follow.create({
				data: { followerId: friend.id, followingId: user.id },
			})
		console.log(`  friend ${f.name}: ${rated.size} films rated`)
	}

	console.log(
		`Seeded ${email}: ${logs.length} diary entries (${plan
			.map((p) => `${p.count} in ${p.year}`)
			.join(
				", "
			)}), ${seen.size} films, ${watchlistIds.length} on the watchlist.`
	)
}

main()
	.catch((e) => {
		console.error(e)
		process.exitCode = 1
	})
	.finally(() => db.$disconnect())
