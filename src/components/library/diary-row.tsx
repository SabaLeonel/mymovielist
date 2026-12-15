"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Heart, MessageSquareText, PenLine, RotateCcw } from "lucide-react"

import { tmdbImage } from "@/tmdb/utils"
import { LogDialog, type LogDraft } from "@/components/library/log-dialog"
import { StarRating } from "@/components/library/star-rating"

export type DiaryEntry = LogDraft & {
	id: string
	film: {
		id: number
		title: string
		posterPath: string | null
		year: number | null
	}
}

export function DiaryRow({ entry }: { entry: DiaryEntry }) {
	const [open, setOpen] = useState(false)
	const date = new Date(entry.watchedOn)

	return (
		<li className="group grid grid-cols-[3rem_2.75rem_1fr_auto] items-center gap-x-4 border-b border-border py-3 md:grid-cols-[4rem_3rem_1fr_9rem_6rem_2.5rem]">
			<span className="font-mono text-2xl leading-none font-semibold tabular-nums md:text-3xl">
				{String(date.getUTCDate()).padStart(2, "0")}
			</span>
			<Link
				href={`/movie/${entry.film.id}`}
				className="relative block aspect-poster w-full overflow-hidden bg-muted"
			>
				{entry.film.posterPath && (
					<Image
						src={tmdbImage.poster(entry.film.posterPath, "w92")}
						alt=""
						fill
						unoptimized
						className="object-cover"
					/>
				)}
			</Link>
			<div className="min-w-0">
				<Link
					href={`/movie/${entry.film.id}`}
					className="block truncate font-medium tracking-tight hover:text-primary"
				>
					{entry.film.title}
				</Link>
				<span className="label-caps text-muted-foreground">
					{entry.film.year ?? "—"}
				</span>
				{entry.review && (
					<p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
						{entry.spoilers ? "Contains spoilers" : entry.review}
					</p>
				)}
				<div className="mt-1 md:hidden">
					<StarRating value={entry.rating} size="sm" />
				</div>
			</div>
			<span className="hidden md:block">
				<StarRating value={entry.rating} size="sm" />
			</span>
			<span className="hidden items-center gap-2.5 text-muted-foreground md:flex">
				<Heart
					className={
						entry.liked
							? "size-4 fill-primary text-primary"
							: "size-4 opacity-20"
					}
					aria-label={entry.liked ? "Liked" : undefined}
				/>
				<RotateCcw
					className={
						entry.rewatch ? "size-4 text-foreground" : "size-4 opacity-20"
					}
					aria-label={entry.rewatch ? "Rewatch" : undefined}
				/>
				<MessageSquareText
					className={
						entry.review ? "size-4 text-foreground" : "size-4 opacity-20"
					}
					aria-label={entry.review ? "Has review" : undefined}
				/>
			</span>
			<button
				type="button"
				onClick={() => setOpen(true)}
				aria-label={`Edit entry for ${entry.film.title}`}
				className="grid size-9 place-items-center opacity-60 transition group-hover:opacity-100 hover:bg-foreground hover:text-background"
			>
				<PenLine className="size-4" />
			</button>
			<LogDialog
				open={open}
				onOpenChange={setOpen}
				film={{
					id: entry.film.id,
					title: entry.film.title,
					year: entry.film.year,
				}}
				initial={entry}
			/>
		</li>
	)
}
