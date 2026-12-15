import Papa from "papaparse"
import { strFromU8, unzipSync } from "fflate"

import type { ImportFilm } from "@/server/actions/import"

type Row = Record<string, string>

const parse = (text: string) =>
	Papa.parse<Row>(text.replace(/^﻿/, ""), {
		header: true,
		skipEmptyLines: true,
	}).data

/** Letterboxd stars (0.5–5) → half-star units (1–10). */
const units = (r?: string) => {
	const n = Number(r)
	return r && n > 0 ? Math.min(10, Math.max(1, Math.round(n * 2))) : null
}

const isoDate = (d?: string) =>
	d && /^\d{4}-\d{2}-\d{2}/.test(d) ? d.slice(0, 10) : null

export type LetterboxdSummary = {
	films: ImportFilm[]
	files: string[]
	counts: Record<string, number>
}

/**
 * Turn a Letterboxd export (the ZIP, or loose CSVs) into one record per film,
 * merging diary, reviews, ratings, watched, likes and watchlist.
 */
export async function readLetterboxd(
	files: File[]
): Promise<LetterboxdSummary> {
	const csvs = new Map<string, string>()
	for (const file of files) {
		if (file.name.toLowerCase().endsWith(".zip")) {
			const entries = unzipSync(new Uint8Array(await file.arrayBuffer()), {
				filter: (f) =>
					f.name.toLowerCase().endsWith(".csv") && !f.name.includes("deleted/"),
			})
			for (const [name, bytes] of Object.entries(entries))
				csvs.set(name.toLowerCase(), strFromU8(bytes))
		} else if (file.name.toLowerCase().endsWith(".csv")) {
			csvs.set(file.name.toLowerCase(), await file.text())
		}
	}

	const find = (name: string) =>
		[...csvs.entries()].find(([k]) => k === name || k.endsWith(`/${name}`))?.[1]
	const films = new Map<string, ImportFilm>()
	const counts: Record<string, number> = {}

	const film = (row: Row) => {
		const name = row.Name?.trim()
		if (!name) return null
		const year = /^\d{4}$/.test(row.Year ?? "") ? row.Year : undefined
		const id = `${name.toLowerCase()}|${year ?? ""}`
		let f = films.get(id)
		if (!f) {
			f = {
				name,
				year,
				watched: false,
				liked: false,
				watchlist: false,
				rating: null,
				logs: [],
			}
			films.set(id, f)
		}
		return f
	}

	const each = (file: string, fn: (row: Row, f: ImportFilm) => void) => {
		const text = find(file)
		if (!text) return
		const rows = parse(text)
		counts[file] = rows.length
		for (const row of rows) {
			const f = film(row)
			if (f) fn(row, f)
		}
	}

	each("watched.csv", (_, f) => (f.watched = true))
	each("ratings.csv", (row, f) => {
		f.rating = units(row.Rating) ?? f.rating
		f.watched = true
	})
	each("likes/films.csv", (_, f) => (f.liked = true))
	if (csvs.has("films.csv")) each("films.csv", (_, f) => (f.liked = true)) // a loose likes file, uploaded on its own
	each("watchlist.csv", (_, f) => (f.watchlist = true))
	each("diary.csv", (row, f) => {
		const watchedOn = isoDate(row["Watched Date"]) ?? isoDate(row.Date)
		if (!watchedOn) return
		f.watched = true
		f.logs.push({
			watchedOn,
			rating: units(row.Rating),
			rewatch: row.Rewatch?.toLowerCase() === "yes",
			review: null,
		})
	})
	each("reviews.csv", (row, f) => {
		const watchedOn = isoDate(row["Watched Date"]) ?? isoDate(row.Date)
		if (!watchedOn || !row.Review) return
		f.watched = true
		const log = f.logs.find((l) => l.watchedOn === watchedOn && !l.review)
		if (log) log.review = row.Review
		else
			f.logs.push({
				watchedOn,
				rating: units(row.Rating),
				rewatch: row.Rewatch?.toLowerCase() === "yes",
				review: row.Review,
			})
	})

	return { films: [...films.values()], files: Object.keys(counts), counts }
}
