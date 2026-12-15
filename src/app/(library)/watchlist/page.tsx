import type { Metadata } from "next"

import { tmdb } from "@/tmdb/api"
import { getUserPrefs, getWatchlist } from "@/server/library/queries"
import { mapLimit } from "@/server/library/films"
import { requireUserId } from "@/server/library/session"
import {
	WatchlistView,
	type WatchlistEntry,
} from "@/components/library/watchlist-view"
import { PageHeader } from "@/components/page-header"

export const metadata: Metadata = { title: "Watchlist" }

/** A fresh random film per request for “Pick for me” links. */
function randomPick(entries: WatchlistEntry[]) {
	return entries.length
		? entries[Math.floor(Math.random() * entries.length)].film.id
		: undefined
}

export default async function WatchlistPage({
	searchParams,
}: PageProps<"/watchlist">) {
	const { pick } = await searchParams
	const userId = await requireUserId("/watchlist")
	const [items, prefs] = await Promise.all([
		getWatchlist(userId),
		getUserPrefs(userId),
	])

	const entries: WatchlistEntry[] = await mapLimit(items, 8, async (item) => {
		let streaming: WatchlistEntry["streaming"] = []
		let watchLink: string | undefined
		try {
			const region = (await tmdb.providers.forMovie(item.filmId)).results?.[
				prefs.region
			]
			watchLink = region?.link
			const all = [
				...(region?.flatrate ?? []),
				...(region?.free ?? []),
				...(region?.ads ?? []),
			]
			streaming = [
				...new Map(
					all.map((p) => [
						p.provider_id,
						{ id: p.provider_id, name: p.provider_name, logo: p.logo_path },
					])
				).values(),
			]
		} catch {
			/* availability is best-effort */
		}
		return {
			addedAt: item.addedAt.toISOString(),
			film: {
				id: item.film.id,
				title: item.film.title,
				posterPath: item.film.posterPath,
				backdropPath: item.film.backdropPath,
				year: item.film.releaseDate?.getUTCFullYear() ?? null,
				runtime: item.film.runtime,
				genres: item.film.genres,
				voteAverage: item.film.voteAverage,
			},
			streaming,
			watchLink,
		}
	})

	const hours = Math.round(
		items.reduce((sum, i) => sum + (i.film.runtime ?? 0), 0) / 60
	)

	return (
		<>
			<PageHeader
				eyebrow={
					<>
						You / Watchlist
						<br />
						<span className="tabular-nums">
							{items.length} films · {hours}h
						</span>
					</>
				}
				title="Watchlist"
				description="Filter by what's on your services, cap the runtime, or let it pick for you. Press / to add more."
			/>
			<WatchlistView
				entries={entries}
				myServices={prefs.streamingProviders}
				initialPick={pick ? randomPick(entries) : undefined}
			/>
		</>
	)
}
