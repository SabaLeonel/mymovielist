import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Heart } from "lucide-react"

import { pad } from "@/lib/utils"
import {
	getDiary,
	getFavorites,
	getLists,
	getUserPrefs,
	getWatchedFilms,
	getWatchlist,
} from "@/server/library/queries"
import { requireUserId } from "@/server/library/session"
import { Columns, RankBars } from "@/components/library/bars"
import { FavoritesEditor } from "@/components/library/favorites-editor"
import { StarRating } from "@/components/library/star-rating"
import { tmdbImage } from "@/tmdb/utils"

export const metadata: Metadata = { title: "Profile" }

const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"]
const MONTH_NAMES = [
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

function top(counts: Map<string, number>, n: number) {
	return [...counts.entries()]
		.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
		.slice(0, n)
		.map(([label, value]) => ({ label, value }))
}

function Section({
	index,
	title,
	aside,
	children,
}: {
	index: number
	title: string
	aside?: React.ReactNode
	children: React.ReactNode
}) {
	return (
		<section className="grid grid-cols-12 gap-x-5 gap-y-6 border-t border-rule pt-6">
			<header className="col-span-12 md:col-span-3">
				<p className="label-caps text-primary tabular-nums">{pad(index)}</p>
				<h2 className="mt-1 text-xl font-semibold tracking-tight">{title}</h2>
				{aside && (
					<div className="mt-1 text-sm text-muted-foreground">{aside}</div>
				)}
			</header>
			<div className="col-span-12 md:col-span-9">{children}</div>
		</section>
	)
}

export default async function ProfilePage() {
	const userId = await requireUserId("/profile")
	const [prefs, watched, logs, favorites, watchlist, lists] = await Promise.all(
		[
			getUserPrefs(userId),
			getWatchedFilms(userId),
			getDiary(userId),
			getFavorites(userId),
			getWatchlist(userId),
			getLists(userId),
		]
	)

	const year = new Date().getUTCFullYear()
	const thisYear = logs.filter((l) => l.watchedOn.getUTCFullYear() === year)
	const minutes = watched.reduce((s, w) => s + (w.film.runtime ?? 0), 0)
	const rated = watched.filter((w) => w.rating)
	const avg = rated.length
		? rated.reduce((s, w) => s + w.rating!, 0) / rated.length / 2
		: null
	const reviews = logs.filter((l) => l.review).length

	const histogram = Array.from({ length: 10 }, (_, i) => {
		const n = rated.filter((w) => w.rating === i + 1).length
		const stars = (i + 1) / 2
		return {
			label: i % 2 ? String(stars) : "",
			value: n,
			tip: `${stars}★ · ${n}`,
		}
	})
	const perMonth = MONTHS.map((m, i) => {
		const n = thisYear.filter((l) => l.watchedOn.getUTCMonth() === i).length
		return { label: m, value: n, tip: `${MONTH_NAMES[i]} · ${n}` }
	})

	const genres = new Map<string, number>()
	const directors = new Map<string, number>()
	const decades = new Map<string, number>()
	for (const { film } of watched) {
		for (const g of film.genres) genres.set(g, (genres.get(g) ?? 0) + 1)
		for (const d of film.directors)
			directors.set(d, (directors.get(d) ?? 0) + 1)
		const y = film.releaseDate?.getUTCFullYear()
		if (y) {
			const key = `${Math.floor(y / 10) * 10}s`
			decades.set(key, (decades.get(key) ?? 0) + 1)
		}
	}
	const decadeBars = [...decades.entries()]
		.sort((a, b) => a[0].localeCompare(b[0]))
		.map(([label, value]) => ({
			label: label.slice(2),
			value,
			tip: `${label} · ${value}`,
		}))

	const favSlots = [0, 1, 2, 3].map((p) => {
		const f = favorites.find((x) => x.position === p)
		return f
			? { id: f.film.id, title: f.film.title, posterPath: f.film.posterPath }
			: null
	})

	const stats = [
		{ label: "Films", value: watched.length.toLocaleString() },
		{ label: `In ${year}`, value: thisYear.length.toLocaleString() },
		{ label: "Hours", value: Math.round(minutes / 60).toLocaleString() },
		{ label: "Avg rating", value: avg ? avg.toFixed(2) : "—" },
		{ label: "Reviews", value: reviews.toLocaleString() },
		{ label: "Watchlist", value: watchlist.length.toLocaleString() },
		{ label: "Lists", value: lists.length.toLocaleString() },
	]

	let i = 0
	const next = () => ++i

	return (
		<>
			<header className="container border-b border-rule pt-12 pb-10 md:pt-20 md:pb-14">
				<div className="grid grid-cols-12 gap-5">
					<div className="col-span-12 md:col-span-3">
						{prefs.image ? (
							<Image
								src={prefs.image}
								alt=""
								width={96}
								height={96}
								unoptimized
								className="size-20 object-cover grayscale md:size-24"
							/>
						) : (
							<span className="grid size-20 place-items-center bg-primary text-3xl font-semibold text-primary-foreground md:size-24">
								{(prefs.name ?? "?").slice(0, 1)}
							</span>
						)}
					</div>
					<div className="col-span-12 md:col-span-9">
						<p className="label-caps text-muted-foreground">Profile</p>
						<h1 className="mt-2 text-5xl leading-[0.9] font-semibold tracking-[-0.05em] md:text-7xl">
							{prefs.name ?? "You"}
						</h1>
						<dl className="mt-10 grid grid-cols-3 gap-x-5 gap-y-6 sm:grid-cols-4 lg:grid-cols-7">
							{stats.map((s) => (
								<div key={s.label} className="border-t border-rule pt-2">
									<dd className="font-mono text-3xl font-semibold tracking-tight tabular-nums">
										{s.value}
									</dd>
									<dt className="mt-1 label-caps text-muted-foreground">
										{s.label}
									</dt>
								</div>
							))}
						</dl>
					</div>
				</div>
			</header>

			<div className="container space-y-16 pt-12">
				<Section
					index={next()}
					title="Favourites"
					aside="Four films that say who you are."
				>
					<FavoritesEditor films={favSlots} />
				</Section>

				<Section
					index={next()}
					title={`${year} in film`}
					aside={
						<>
							<span className="tabular-nums">{thisYear.length}</span> diary
							entries ·{" "}
							<Link
								href={`/diary?year=${year}`}
								className="underline underline-offset-4"
							>
								open diary
							</Link>
						</>
					}
				>
					<Columns
						data={perMonth}
						label={`Films logged per month in ${year}`}
					/>
				</Section>

				<Section
					index={next()}
					title="Ratings"
					aside={
						avg
							? `${rated.length} rated · avg ${avg.toFixed(2)}★`
							: "Rate films to see your spread."
					}
				>
					<Columns data={histogram} label="Distribution of your ratings" />
				</Section>

				<Section index={next()} title="Taste">
					<div className="grid gap-10 md:grid-cols-3">
						<div>
							<h3 className="mb-4 label-caps text-muted-foreground">
								Top genres
							</h3>
							<RankBars data={top(genres, 8)} />
						</div>
						<div>
							<h3 className="mb-4 label-caps text-muted-foreground">
								Most-watched directors
							</h3>
							<RankBars data={top(directors, 8)} />
						</div>
						<div>
							<h3 className="mb-4 label-caps text-muted-foreground">Decades</h3>
							{decadeBars.length ? (
								<Columns
									data={decadeBars}
									label="Films watched by release decade"
								/>
							) : (
								<p className="text-sm text-muted-foreground">
									Not enough data yet.
								</p>
							)}
						</div>
					</div>
				</Section>

				<Section index={next()} title="Recent activity">
					{logs.length === 0 ? (
						<p className="text-muted-foreground">Nothing logged yet.</p>
					) : (
						<ul className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-8">
							{logs.slice(0, 8).map((l) => (
								<li key={l.id}>
									<Link href={`/movie/${l.film.id}`} className="group block">
										<div className="relative aspect-poster overflow-hidden bg-muted">
											{l.film.posterPath && (
												<Image
													src={tmdbImage.poster(l.film.posterPath, "w185")}
													alt={l.film.title}
													fill
													unoptimized
													className="object-cover"
												/>
											)}
										</div>
										<div className="mt-2 flex items-center gap-1.5">
											<StarRating value={l.rating} size="sm" />
											{l.liked && (
												<Heart className="size-3 fill-primary text-primary" />
											)}
										</div>
									</Link>
								</li>
							))}
						</ul>
					)}
				</Section>
			</div>
		</>
	)
}
