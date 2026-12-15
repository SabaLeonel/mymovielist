import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"

import { cn } from "@/lib/utils"
import { starString } from "@/lib/rating"
import { getDiaryYears } from "@/server/library/queries"
import {
	criticType,
	getRecap,
	MONTH_NAMES,
	type RecapFilm,
} from "@/server/library/recap"
import { requireUserId } from "@/server/library/session"
import { BadgeGrid } from "@/components/library/badge-grid"
import { Columns, RankBars } from "@/components/library/bars"
import { RecapShare } from "@/components/library/recap-share"
import { Section } from "@/components/library/section"
import { PageHeader } from "@/components/page-header"
import { tmdbImage } from "@/tmdb/utils"

const dayFmt = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "long",
	timeZone: "UTC",
})

function parseYear(raw: string) {
	const year = Number(raw)
	const now = new Date().getUTCFullYear()
	return /^\d{4}$/.test(raw) && year >= 1900 && year <= now ? year : null
}

export async function generateMetadata({
	params,
}: PageProps<"/recap/[year]">): Promise<Metadata> {
	const { year } = await params
	return { title: `${year} in review` }
}

function Poster({
	film,
	size = "w185",
	className,
}: {
	film: RecapFilm
	size?: "w185" | "w500"
	className?: string
}) {
	return (
		<div
			className={cn("relative aspect-poster overflow-hidden bg-muted", className)}
		>
			{film.posterPath && (
				<Image
					src={tmdbImage.poster(film.posterPath, size)}
					alt={film.title}
					fill
					unoptimized
					className="object-cover"
				/>
			)}
		</div>
	)
}

function FilmFact({
	label,
	film,
	note,
}: {
	label: string
	film: RecapFilm | null
	note?: string
}) {
	if (!film) return null
	return (
		<Link
			href={`/movie/${film.id}`}
			className="group flex items-center gap-4 bg-muted/50 p-3 transition-colors hover:bg-muted"
		>
			<Poster film={film} className="w-14 shrink-0" />
			<div className="min-w-0">
				<p className="label-caps text-muted-foreground">{label}</p>
				<p className="mt-1 truncate font-medium group-hover:text-primary">
					{film.title}
				</p>
				<p className="text-sm text-muted-foreground tabular-nums">
					{[film.year, note].filter(Boolean).join(" · ")}
				</p>
			</div>
		</Link>
	)
}

function Fact({ value, label }: { value: React.ReactNode; label: string }) {
	return (
		<div className="flex flex-col-reverse gap-1 bg-muted/50 px-4 py-4">
			<dt className="truncate text-sm text-muted-foreground">{label}</dt>
			<dd className="text-2xl font-semibold tracking-tight tabular-nums">
				{value}
			</dd>
		</div>
	)
}

export default async function RecapPage({
	params,
}: PageProps<"/recap/[year]">) {
	const { year: raw } = await params
	const year = parseYear(raw)
	if (!year) notFound()

	const userId = await requireUserId(`/recap/${year}`)
	const [recap, years] = await Promise.all([
		getRecap(userId, year),
		getDiaryYears(userId),
	])
	const switcherYears = [...new Set([year, ...years])].sort((a, b) => b - a)
	const persona = criticType(recap.averageGap)

	const yearNav = (
		<nav className="flex flex-wrap gap-1" aria-label="Choose a year">
			{switcherYears.map((y) => (
				<Link
					key={y}
					href={`/recap/${y}`}
					className={cn(
						"border px-3 py-2 label-caps tabular-nums",
						y === year
							? "border-foreground bg-foreground text-background"
							: "border-border hover:border-foreground"
					)}
				>
					{y}
				</Link>
			))}
		</nav>
	)

	if (recap.entries === 0) {
		return (
			<>
				<PageHeader
					eyebrow="You / Year in review"
					title={`${year} in film`}
					description={`Nothing logged in ${year} yet. Log films in your diary and your review builds itself.`}
					actions={yearNav}
				/>
				<div className="container pt-12">
					<Link href="/diary" className="underline underline-offset-4">
						Open your diary
					</Link>
				</div>
			</>
		)
	}

	const delta = recap.entries - recap.previousYearCount
	const stats = [
		{ label: "Films", value: recap.films.toLocaleString() },
		{ label: "Diary entries", value: recap.entries.toLocaleString() },
		{ label: "Hours", value: recap.hours.toLocaleString() },
		{
			label: "Avg rating",
			value: recap.avgRating ? `${recap.avgRating.toFixed(2)}★` : "—",
		},
		{ label: "Rewatches", value: recap.rewatches.toLocaleString() },
		{ label: "Reviews", value: recap.reviews.toLocaleString() },
		{
			label: `vs ${year - 1}`,
			value: recap.previousYearCount
				? `${delta >= 0 ? "+" : ""}${delta}`
				: "New",
		},
	]

	const earned = recap.badges.filter((b) => b.earned).length
	let i = 0
	const next = () => ++i

	return (
		<>
			<PageHeader
				eyebrow={
					<>
						You / Year in review
						<br />
						<span className="tabular-nums">
							{earned} of {recap.badges.length} badges
						</span>
					</>
				}
				title={`${year} in film`}
				description={
					<>
						{recap.films} films and {recap.hours} hours in the dark.
						{persona && (
							<>
								{" "}
								Your critic type:{" "}
								<span className="font-medium text-foreground">{persona}</span>.
							</>
						)}
					</>
				}
				actions={
					<>
						<RecapShare year={year} />
						<span className="w-full" />
						{yearNav}
					</>
				}
			/>

			<div className="container space-y-16 pt-12">
				<dl className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
					{stats.map((s) => (
						<Fact key={s.label} value={s.value} label={s.label} />
					))}
				</dl>

				{recap.topRated.length > 0 && (
					<Section
						index={next()}
						title="Your top films"
						aside={`Your highest-rated films of ${year}.`}
					>
						<ol className="grid grid-cols-3 gap-4 sm:grid-cols-5">
							{recap.topRated.map((f, n) => (
								<li key={f.id}>
									<Link href={`/movie/${f.id}`} className="group block">
										<Poster film={f} size="w500" />
										<p className="mt-2 label-caps text-primary tabular-nums">
											{String(n + 1).padStart(2, "0")}
										</p>
										<p className="truncate text-sm font-medium group-hover:text-primary">
											{f.title}
										</p>
										<p className="text-sm text-primary">{starString(f.rating)}</p>
									</Link>
								</li>
							))}
						</ol>
					</Section>
				)}

				<Section
					index={next()}
					title="Rhythm"
					aside={
						recap.busiestMonth &&
						`${recap.busiestMonth.name} was your busiest month.`
					}
				>
					<Columns
						data={recap.perMonth.map((n, m) => ({
							label: MONTH_NAMES[m]!.slice(0, 1),
							value: n,
							tip: `${MONTH_NAMES[m]} · ${n}`,
						}))}
						label={`Films logged per month in ${year}`}
					/>
					<dl className="mt-8 grid grid-cols-2 gap-2 md:grid-cols-4">
						<Fact
							value={recap.busiestMonth?.count ?? 0}
							label={`In ${recap.busiestMonth?.name ?? "—"}`}
						/>
						<Fact value={recap.favouriteDay ?? "—"} label="Favourite day" />
						<Fact
							value={recap.biggestDay?.count ?? 0}
							label={
								recap.biggestDay
									? `Films on ${dayFmt.format(new Date(recap.biggestDay.date))}`
									: "Biggest day"
							}
						/>
						<Fact
							value={`${recap.streak} ${recap.streak === 1 ? "day" : "days"}`}
							label="Longest streak"
						/>
					</dl>
				</Section>

				<Section index={next()} title="Taste">
					<div className="grid gap-10 md:grid-cols-3">
						<div>
							<h3 className="mb-4 label-caps text-muted-foreground">
								Top genres
							</h3>
							<RankBars data={recap.topGenres} />
						</div>
						<div>
							<h3 className="mb-4 label-caps text-muted-foreground">
								Directors
							</h3>
							<RankBars data={recap.topDirectors} />
						</div>
						<div>
							<h3 className="mb-4 label-caps text-muted-foreground">
								Release decades
							</h3>
							<Columns
								data={recap.decades.map((d) => ({
									label: d.label.slice(2),
									value: d.value,
									tip: `${d.label} · ${d.value}`,
								}))}
								label="Films watched by release decade"
							/>
						</div>
					</div>
				</Section>

				{(recap.hotTake || recap.coldTake) && (
					<Section
						index={next()}
						title="Hot takes"
						aside="Where you parted ways with the crowd."
					>
						<div className="grid gap-2 md:grid-cols-2">
							<FilmFact
								label="You loved it more than most"
								film={recap.hotTake}
								note={
									recap.hotTake
										? `You ${starString(recap.hotTake.rating)} · crowd ${(recap.hotTake.crowd / 2).toFixed(1)}★`
										: undefined
								}
							/>
							<FilmFact
								label="Everyone else liked it more"
								film={recap.coldTake}
								note={
									recap.coldTake
										? `You ${starString(recap.coldTake.rating)} · crowd ${(recap.coldTake.crowd / 2).toFixed(1)}★`
										: undefined
								}
							/>
						</div>
					</Section>
				)}

				<Section index={next()} title="Records">
					<div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
						<FilmFact label="First film of the year" film={recap.first} />
						<FilmFact label="Last film so far" film={recap.last} />
						<FilmFact label="Oldest film" film={recap.oldest} />
						<FilmFact label="Newest film" film={recap.newest} />
						<FilmFact
							label="Longest film"
							film={recap.longest}
							note={recap.longest ? `${recap.longest.runtime} min` : undefined}
						/>
						<FilmFact
							label="Shortest film"
							film={recap.shortest}
							note={recap.shortest ? `${recap.shortest.runtime} min` : undefined}
						/>
					</div>
				</Section>

				<Section
					index={next()}
					title="Badges"
					aside={`${earned} of ${recap.badges.length} unlocked in ${year}.`}
				>
					<BadgeGrid badges={recap.badges} />
				</Section>
			</div>
		</>
	)
}
