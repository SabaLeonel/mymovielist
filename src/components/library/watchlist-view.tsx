"use client"

import { useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Eye, Shuffle, Tv } from "lucide-react"

import { tmdbImage } from "@/tmdb/utils"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogTitle,
} from "@/components/ui/dialog"
import { useLibrary } from "@/components/library/library-provider"
import { LogDialog } from "@/components/library/log-dialog"
import { MediaTile } from "@/components/media/media-tile"

export type WatchlistEntry = {
	addedAt: string
	film: {
		id: number
		title: string
		posterPath: string | null
		backdropPath: string | null
		year: number | null
		runtime: number | null
		genres: string[]
		voteAverage: number | null
	}
	/** Streaming services (flatrate/free/ads) for the user's region */
	streaming: { id: number; name: string; logo: string }[]
	watchLink?: string
}

const SORTS = {
	added: {
		label: "Recently added",
		fn: (a: WatchlistEntry, b: WatchlistEntry) =>
			b.addedAt.localeCompare(a.addedAt),
	},
	oldest: {
		label: "Added longest ago",
		fn: (a: WatchlistEntry, b: WatchlistEntry) =>
			a.addedAt.localeCompare(b.addedAt),
	},
	release: {
		label: "Newest releases",
		fn: (a: WatchlistEntry, b: WatchlistEntry) =>
			(b.film.year ?? 0) - (a.film.year ?? 0),
	},
	short: {
		label: "Shortest first",
		fn: (a: WatchlistEntry, b: WatchlistEntry) =>
			(a.film.runtime || 999) - (b.film.runtime || 999),
	},
	rated: {
		label: "Highest rated",
		fn: (a: WatchlistEntry, b: WatchlistEntry) =>
			(b.film.voteAverage ?? 0) - (a.film.voteAverage ?? 0),
	},
	title: {
		label: "Title A–Z",
		fn: (a: WatchlistEntry, b: WatchlistEntry) =>
			a.film.title.localeCompare(b.film.title),
	},
} as const

type SortKey = keyof typeof SORTS

export function WatchlistView({
	entries,
	myServices,
	initialPick,
}: {
	entries: WatchlistEntry[]
	myServices: number[]
	/** Film id chosen server-side for ?pick=1 */
	initialPick?: number
}) {
	const library = useLibrary()
	const [sort, setSort] = useState<SortKey>("added")
	const [onMine, setOnMine] = useState(false)
	const [genre, setGenre] = useState<string | null>(null)
	const [maxRuntime, setMaxRuntime] = useState<number | null>(null)
	const [pick, setPick] = useState<WatchlistEntry | null>(
		() => entries.find((e) => e.film.id === initialPick) ?? null
	)
	const [logFor, setLogFor] = useState<WatchlistEntry | null>(null)

	// Films removed elsewhere (or via undo-able toasts) disappear instantly.
	const live = entries.filter((e) => library.inWatchlist(e.film.id))

	const genres = useMemo(() => {
		const counts = new Map<string, number>()
		for (const e of entries)
			for (const g of e.film.genres) counts.set(g, (counts.get(g) ?? 0) + 1)
		return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([g]) => g)
	}, [entries])

	const visible = live
		.filter(
			(e) => !onMine || e.streaming.some((s) => myServices.includes(s.id))
		)
		.filter((e) => !genre || e.film.genres.includes(genre))
		.filter((e) => !maxRuntime || (e.film.runtime ?? 0) <= maxRuntime)
		.toSorted(SORTS[sort].fn)

	const shuffle = (exclude?: number) => {
		const pool = visible.filter((e) => e.film.id !== exclude)
		const from = pool.length ? pool : visible
		setPick(from[Math.floor(Math.random() * from.length)] ?? null)
	}

	if (!live.length) {
		return (
			<div className="container py-20">
				<p className="text-2xl font-medium tracking-tight">Nothing queued.</p>
				<p className="mt-2 max-w-md text-muted-foreground">
					Hover any poster and tap the clock, or press{" "}
					<kbd className="border border-border px-1 font-mono text-xs">W</kbd>{" "}
					on a film page.
				</p>
				<Button asChild className="mt-6">
					<Link href="/movie/discover">
						Discover films <ArrowRight />
					</Link>
				</Button>
			</div>
		)
	}

	const chip = (active: boolean) =>
		cn(
			"border px-3 py-1.5 text-sm transition-colors",
			active
				? "border-foreground bg-foreground text-background"
				: "border-border hover:border-foreground"
		)

	return (
		<>
			<div className="sticky top-16 z-20 container border-b border-border bg-background/90 py-3 backdrop-blur">
				<div className="flex flex-wrap items-center gap-2">
					<Button onClick={() => shuffle()} className="mr-2">
						<Shuffle /> Pick for me
					</Button>
					{myServices.length > 0 ? (
						<button
							type="button"
							aria-pressed={onMine}
							onClick={() => setOnMine(!onMine)}
							className={cn(chip(onMine), "flex items-center gap-1.5")}
						>
							<Tv className="size-3.5" /> On my services
						</button>
					) : (
						<Link
							href="/settings#services"
							className="mr-2 label-caps text-muted-foreground underline underline-offset-4 hover:text-foreground"
						>
							Set your streaming services
						</Link>
					)}
					{[90, 120].map((m) => (
						<button
							key={m}
							type="button"
							aria-pressed={maxRuntime === m}
							onClick={() => setMaxRuntime(maxRuntime === m ? null : m)}
							className={chip(maxRuntime === m)}
						>
							Under {m === 90 ? "1h30" : "2h"}
						</button>
					))}
					<select
						aria-label="Genre"
						value={genre ?? ""}
						onChange={(e) => setGenre(e.target.value || null)}
						className="h-9 border border-border bg-transparent px-2 text-sm hover:border-foreground"
					>
						<option value="">All genres</option>
						{genres.map((g) => (
							<option key={g}>{g}</option>
						))}
					</select>
					<select
						aria-label="Sort"
						value={sort}
						onChange={(e) => setSort(e.target.value as SortKey)}
						className="ml-auto h-9 border border-border bg-transparent px-2 text-sm hover:border-foreground"
					>
						{Object.entries(SORTS).map(([k, v]) => (
							<option key={k} value={k}>
								{v.label}
							</option>
						))}
					</select>
					<span className="label-caps text-muted-foreground tabular-nums">
						{visible.length} / {live.length}
					</span>
				</div>
			</div>

			<div className="container pt-8">
				{visible.length === 0 ? (
					<p className="py-16 text-muted-foreground">
						No films match these filters.
					</p>
				) : (
					<div className="grid-list">
						{visible.map((e) => {
							const mine = e.streaming.filter((s) => myServices.includes(s.id))
							return (
								<div key={e.film.id}>
									<MediaTile
										href={`/movie/${e.film.id}`}
										image={e.film.posterPath ?? undefined}
										title={e.film.title}
										rating={e.film.voteAverage ?? undefined}
										film={{ id: e.film.id, title: e.film.title }}
										meta={[
											e.film.year,
											e.film.runtime ? `${e.film.runtime} min` : null,
										]
											.filter(Boolean)
											.join(" · ")}
									/>
									{(mine.length ? mine : e.streaming).length > 0 && (
										<div className="mt-2 flex gap-1">
											{(mine.length ? mine : e.streaming)
												.slice(0, 4)
												.map((s) => (
													<span
														key={s.id}
														title={s.name}
														className={cn(
															"relative size-5 overflow-hidden",
															!mine.length && "opacity-40 grayscale"
														)}
													>
														<Image
															src={tmdbImage.logo(s.logo, "w45")}
															alt={s.name}
															fill
															unoptimized
														/>
													</span>
												))}
										</div>
									)}
								</div>
							)
						})}
					</div>
				)}
			</div>

			<Dialog open={!!pick} onOpenChange={(o) => !o && setPick(null)}>
				<DialogContent
					className="gap-0 overflow-hidden p-0 sm:max-w-2xl"
					onKeyDown={(e) => {
						if (e.key === " " && pick) {
							e.preventDefault()
							shuffle(pick.film.id)
						}
					}}
				>
					{pick && (
						<div key={pick.film.id} className="animate-rise">
							<div className="relative aspect-video bg-muted">
								{(pick.film.backdropPath || pick.film.posterPath) && (
									<Image
										src={
											pick.film.backdropPath
												? tmdbImage.backdrop(pick.film.backdropPath, "w1280")
												: tmdbImage.poster(pick.film.posterPath!, "w780")
										}
										alt=""
										fill
										unoptimized
										className="object-cover"
									/>
								)}
								<span className="absolute top-0 left-0 h-2 w-24 bg-primary" />
							</div>
							<div className="space-y-4 p-6">
								<p className="label-caps text-primary">Tonight, watch</p>
								<DialogTitle className="text-4xl leading-none font-semibold tracking-[-0.04em]">
									{pick.film.title}
								</DialogTitle>
								<DialogDescription className="label-caps text-muted-foreground">
									{[
										pick.film.year,
										pick.film.runtime ? `${pick.film.runtime} min` : null,
										pick.film.genres.slice(0, 3).join(" / "),
									]
										.filter(Boolean)
										.join(" · ")}
								</DialogDescription>
								{pick.streaming.length > 0 && (
									<p className="text-sm">
										Streaming on{" "}
										{(pick.streaming.some((s) => myServices.includes(s.id))
											? pick.streaming.filter((s) => myServices.includes(s.id))
											: pick.streaming
										)
											.map((s) => s.name)
											.join(", ")}
									</p>
								)}
								<div className="flex flex-wrap gap-2 pt-2">
									<Button
										variant="outline"
										onClick={() => shuffle(pick.film.id)}
									>
										<Shuffle /> Another{" "}
										<kbd className="ml-1 font-mono text-[0.625rem] opacity-60">
											space
										</kbd>
									</Button>
									<Button asChild variant="outline">
										<Link href={`/movie/${pick.film.id}`}>Open film</Link>
									</Button>
									{pick.watchLink && (
										<Button asChild variant="outline">
											<a href={pick.watchLink} target="_blank" rel="noreferrer">
												Where to watch ↗
											</a>
										</Button>
									)}
									<Button
										className="ml-auto"
										onClick={() => {
											setLogFor(pick)
											setPick(null)
										}}
									>
										<Eye /> I watched it
									</Button>
								</div>
							</div>
						</div>
					)}
				</DialogContent>
			</Dialog>

			{logFor && (
				<LogDialog
					open={!!logFor}
					onOpenChange={(o) => !o && setLogFor(null)}
					film={{
						id: logFor.film.id,
						title: logFor.film.title,
						year: logFor.film.year,
					}}
				/>
			)}
		</>
	)
}
