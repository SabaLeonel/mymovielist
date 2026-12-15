import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { cn } from "@/lib/utils"
import { starString } from "@/lib/rating"
import { getDiaryYears } from "@/server/library/queries"
import { criticType, getRecap, MONTH_NAMES } from "@/server/library/recap"
import { requireUserId } from "@/server/library/session"
import { BadgeGrid } from "@/components/library/badge-grid"
import { Columns, RankBars } from "@/components/library/bars"
import { RecapShare } from "@/components/library/recap-share"
import { Section } from "@/components/library/section"
import {
	FilmTile,
	PosterRow,
	StatGrid,
	StatTile,
} from "@/components/library/tiles"
import { PageHeader } from "@/components/page-header"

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
				<StatGrid className="sm:grid-cols-4 lg:grid-cols-7">
					{stats.map((s) => (
						<StatTile key={s.label} value={s.value} label={s.label} />
					))}
				</StatGrid>

				{recap.topRated.length > 0 && (
					<Section
						index={next()}
						title="Your top films"
						aside={`Your highest-rated films of ${year}.`}
					>
						<PosterRow
							films={recap.topRated}
							ranked
							caption={(f) => (
								<p className="text-sm text-primary">
									{starString(
										recap.topRated.find((t) => t.id === f.id)?.rating
									)}
								</p>
							)}
						/>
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
					<StatGrid className="mt-8 md:grid-cols-4">
						<StatTile
							value={recap.busiestMonth?.count ?? 0}
							label={`In ${recap.busiestMonth?.name ?? "—"}`}
						/>
						<StatTile value={recap.favouriteDay ?? "—"} label="Favourite day" />
						<StatTile
							value={recap.biggestDay?.count ?? 0}
							label={
								recap.biggestDay
									? `Films on ${dayFmt.format(new Date(recap.biggestDay.date))}`
									: "Biggest day"
							}
						/>
						<StatTile
							value={`${recap.streak} ${recap.streak === 1 ? "day" : "days"}`}
							label="Longest streak"
						/>
					</StatGrid>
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
							<FilmTile
								label="You loved it more than most"
								film={recap.hotTake}
								note={
									recap.hotTake
										? `You ${starString(recap.hotTake.rating)} · crowd ${(recap.hotTake.crowd / 2).toFixed(1)}★`
										: undefined
								}
							/>
							<FilmTile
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
						<FilmTile label="First film of the year" film={recap.first} />
						<FilmTile label="Last film so far" film={recap.last} />
						<FilmTile label="Oldest film" film={recap.oldest} />
						<FilmTile label="Newest film" film={recap.newest} />
						<FilmTile
							label="Longest film"
							film={recap.longest}
							note={recap.longest ? `${recap.longest.runtime} min` : undefined}
						/>
						<FilmTile
							label="Shortest film"
							film={recap.shortest}
							note={
								recap.shortest ? `${recap.shortest.runtime} min` : undefined
							}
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
