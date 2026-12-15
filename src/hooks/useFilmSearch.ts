"use client"

import { useEffect, useState } from "react"

import type { SearchHit } from "@/app/api/search/route"

/** Debounced, abortable search against /api/search. */
export function useFilmSearch(
	query: string,
	type: "movie" | "multi" = "multi",
	delay = 160
) {
	const [results, setResults] = useState<SearchHit[]>([])
	const [loading, setLoading] = useState(false)
	const q = query.trim()

	const [lastQ, setLastQ] = useState(q)
	if (lastQ !== q) {
		setLastQ(q)
		if (!q) setResults([])
		setLoading(!!q)
	}

	useEffect(() => {
		if (!q) return
		const controller = new AbortController()
		const timer = setTimeout(async () => {
			try {
				const res = await fetch(
					`/api/search?type=${type}&q=${encodeURIComponent(q)}`,
					{ signal: controller.signal }
				)
				const json = (await res.json()) as { results: SearchHit[] }
				setResults(json.results)
			} catch {
				/* aborted or offline */
			} finally {
				if (!controller.signal.aborted) setLoading(false)
			}
		}, delay)
		return () => {
			clearTimeout(timer)
			controller.abort()
		}
	}, [q, type, delay])

	return { results, loading }
}
