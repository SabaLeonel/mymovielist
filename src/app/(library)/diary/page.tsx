import type { Metadata } from "next"
import Link from "next/link"

import { cn } from "@/lib/utils"
import { getDiary, getDiaryYears } from "@/server/library/queries"
import { requireUserId } from "@/server/library/session"
import { Button } from "@/components/ui/button"
import { DiaryRow, type DiaryEntry } from "@/components/library/diary-row"
import { PageHeader } from "@/components/page-header"

export const metadata: Metadata = { title: "Diary" }

const monthFmt = new Intl.DateTimeFormat("en-GB", {
	month: "long",
	year: "numeric",
	timeZone: "UTC",
})

export default async function DiaryPage({ searchParams }: PageProps<"/diary">) {
	const userId = await requireUserId("/diary")
	const { year: yearParam } = await searchParams
	const years = await getDiaryYears(userId)
	const year =
		typeof yearParam === "string" && /^\d{4}$/.test(yearParam)
			? Number(yearParam)
			: undefined
	const logs = await getDiary(userId, year)

	const months = new Map<string, DiaryEntry[]>()
	for (const log of logs) {
		const key = monthFmt.format(log.watchedOn)
		const entry: DiaryEntry = {
			id: log.id,
			watchedOn: log.watchedOn.toISOString().slice(0, 10),
			rating: log.rating,
			liked: log.liked,
			rewatch: log.rewatch,
			review: log.review ?? "",
			spoilers: log.spoilers,
			film: {
				id: log.film.id,
				title: log.film.title,
				posterPath: log.film.posterPath,
				year: log.film.releaseDate?.getUTCFullYear() ?? null,
			},
		}
		months.set(key, [...(months.get(key) ?? []), entry])
	}

	return (
		<>
			<PageHeader
				eyebrow={
					<>
						You / Diary
						<br />
						<span className="tabular-nums">
							{logs.length} {logs.length === 1 ? "entry" : "entries"}
						</span>
					</>
				}
				title="Diary"
				description="Every viewing, by date. Press L on any film page to log it."
				actions={
					years.length > 0 ? (
						<nav className="flex flex-wrap gap-1" aria-label="Filter by year">
							<Link
								href="/diary"
								className={cn(
									"border px-3 py-2 label-caps",
									!year
										? "border-foreground bg-foreground text-background"
										: "border-border hover:border-foreground"
								)}
							>
								All
							</Link>
							{years.map((y) => (
								<Link
									key={y}
									href={`/diary?year=${y}`}
									className={cn(
										"border px-3 py-2 label-caps tabular-nums",
										year === y
											? "border-foreground bg-foreground text-background"
											: "border-border hover:border-foreground"
									)}
								>
									{y}
								</Link>
							))}
						</nav>
					) : undefined
				}
			/>

			<div className="container pt-6">
				{logs.length === 0 ? (
					<div className="py-20">
						<p className="text-2xl font-medium tracking-tight">
							Your diary is empty.
						</p>
						<p className="mt-2 max-w-md text-muted-foreground">
							Open any film and press{" "}
							<kbd className="border border-border px-1 font-mono text-xs">
								L
							</kbd>{" "}
							to log it, or import your Letterboxd history in settings.
						</p>
						<div className="mt-6 flex gap-2">
							<Button asChild>
								<Link href="/trending/movie">Browse trending</Link>
							</Button>
							<Button asChild variant="outline">
								<Link href="/settings#import">Import from Letterboxd</Link>
							</Button>
						</div>
					</div>
				) : (
					[...months.entries()].map(([month, entries]) => (
						<section key={month} className="grid grid-cols-12 gap-x-5 pt-8">
							<h2 className="col-span-12 mb-2 label-caps text-primary md:col-span-3 md:mb-0 md:pt-4">
								{month}
								<span className="block text-muted-foreground tabular-nums">
									{entries.length} films
								</span>
							</h2>
							<ol className="col-span-12 border-t border-rule md:col-span-9">
								{entries.map((entry) => (
									<DiaryRow key={entry.id} entry={entry} />
								))}
							</ol>
						</section>
					))
				)}
			</div>
		</>
	)
}
