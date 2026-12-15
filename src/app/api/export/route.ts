import { db } from "@/server/db"
import { currentUserId } from "@/server/library/session"

const csvCell = (v: unknown) => {
	const s = v == null ? "" : String(v)
	return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
const csv = (rows: unknown[][]) =>
	rows.map((r) => r.map(csvCell).join(",")).join("\r\n")

/** Diary + film states as a Letterboxd-compatible CSV (importable back into Letterboxd). */
export async function GET() {
	const userId = await currentUserId()
	if (!userId) return new Response("Unauthorized", { status: 401 })

	const [logs, films, watchlist] = await Promise.all([
		db.log.findMany({
			where: { userId },
			include: { film: true },
			orderBy: { watchedOn: "asc" },
		}),
		db.userFilm.findMany({ where: { userId }, include: { film: true } }),
		db.watchlistItem.findMany({ where: { userId }, include: { film: true } }),
	])

	const loggedFilms = new Set(logs.map((l) => l.filmId))
	const rows: unknown[][] = [
		[
			"tmdbID",
			"Title",
			"Year",
			"Rating",
			"WatchedDate",
			"Rewatch",
			"Liked",
			"Review",
			"Watchlist",
		],
	]
	for (const l of logs) {
		rows.push([
			l.filmId,
			l.film.title,
			l.film.releaseDate?.getUTCFullYear(),
			l.rating ? l.rating / 2 : "",
			l.watchedOn.toISOString().slice(0, 10),
			l.rewatch ? "true" : "",
			l.liked ? "true" : "",
			l.review ?? "",
			"",
		])
	}
	for (const f of films) {
		if (loggedFilms.has(f.filmId) || !f.watched) continue
		rows.push([
			f.filmId,
			f.film.title,
			f.film.releaseDate?.getUTCFullYear(),
			f.rating ? f.rating / 2 : "",
			"",
			"",
			f.liked ? "true" : "",
			"",
			"",
		])
	}
	for (const w of watchlist) {
		rows.push([
			w.filmId,
			w.film.title,
			w.film.releaseDate?.getUTCFullYear(),
			"",
			"",
			"",
			"",
			"",
			"true",
		])
	}

	const date = new Date().toISOString().slice(0, 10)
	return new Response("﻿" + csv(rows), {
		headers: {
			"Content-Type": "text/csv; charset=utf-8",
			"Content-Disposition": `attachment; filename="mymovielist-${date}.csv"`,
			"Cache-Control": "no-store",
		},
	})
}
