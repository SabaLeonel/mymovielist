"use client"

import { Clock, Eye } from "lucide-react"

import { cn } from "@/lib/utils"
import { starString } from "@/lib/rating"
import { useLibrary } from "@/components/library/library-provider"

/** Hover quick-actions + state badge layered over a poster. */
export function TileActions({ film }: { film: { id: number; title: string } }) {
	const library = useLibrary()
	const watched = library.isWatched(film.id)
	const queued = library.inWatchlist(film.id)

	const stop = (fn: () => void) => (e: React.MouseEvent) => {
		e.preventDefault()
		e.stopPropagation()
		fn()
	}

	return (
		<>
			{(watched || queued) && (
				<span className="absolute top-2 left-2 z-10 flex items-center gap-1 bg-foreground px-1.5 py-0.5 label-caps text-background transition-opacity group-hover:opacity-0">
					{watched ? <Eye className="size-3" /> : <Clock className="size-3" />}
					{watched ? "Seen" : "Queued"}
				</span>
			)}
			<span className="absolute top-2 right-2 z-10 flex translate-y-1 gap-1 opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100">
				<button
					type="button"
					aria-label={watched ? "Mark as not watched" : "Mark as watched"}
					aria-pressed={watched}
					onClick={stop(() => library.toggleWatched(film))}
					className={cn(
						"grid size-8 place-items-center backdrop-blur transition-colors",
						watched
							? "bg-primary text-primary-foreground"
							: "bg-background/85 text-foreground hover:bg-foreground hover:text-background"
					)}
				>
					<Eye className="size-4" />
				</button>
				<button
					type="button"
					aria-label={queued ? "Remove from watchlist" : "Add to watchlist"}
					aria-pressed={queued}
					onClick={stop(() => library.toggleWatchlist(film))}
					className={cn(
						"grid size-8 place-items-center backdrop-blur transition-colors",
						queued
							? "bg-primary text-primary-foreground"
							: "bg-background/85 text-foreground hover:bg-foreground hover:text-background"
					)}
				>
					<Clock className="size-4" />
				</button>
			</span>
		</>
	)
}

/** The signed-in user's rating, in red stars, under a tile caption. */
export function TileUserRating({ filmId }: { filmId: number }) {
	const library = useLibrary()
	const r = library.ratingOf(filmId)
	if (!r) return null
	return (
		<span className="text-xs tracking-tight text-primary">{starString(r)}</span>
	)
}
