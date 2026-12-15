"use client"

import { useEffect, useEffectEvent, useState } from "react"
import { Clock, Eye, Heart, ListPlus, PenLine } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useLibrary } from "@/components/library/library-provider"
import { ListMenu } from "@/components/library/list-menu"
import { LogDialog, type LogDraft } from "@/components/library/log-dialog"
import { StarRating } from "@/components/library/star-rating"

export type FilmLogEntry = LogDraft & { id: string }

interface FilmActionsProps {
	film: { id: number; title: string; year?: number | null }
	logs: FilmLogEntry[]
}

const isTyping = (el: EventTarget | null) =>
	el instanceof HTMLElement &&
	(el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))

function Kbd({ children }: { children: React.ReactNode }) {
	return (
		<kbd className="ml-auto hidden border border-border px-1 font-mono text-[0.625rem] leading-4 text-muted-foreground lg:inline">
			{children}
		</kbd>
	)
}

/** The film's action panel: watched / like / watchlist, rating, diary and lists. */
export function FilmActions({ film, logs }: FilmActionsProps) {
	const library = useLibrary()
	const [logOpen, setLogOpen] = useState(false)
	const [editing, setEditing] = useState<FilmLogEntry | undefined>()

	const watched = library.isWatched(film.id)
	const liked = library.isLiked(film.id)
	const queued = library.inWatchlist(film.id)
	const rating = library.ratingOf(film.id)

	const openLog = (entry?: FilmLogEntry) => {
		if (!library.signedIn) return void library.toggleWatchlist(film)
		setEditing(entry)
		setLogOpen(true)
	}

	const onKey = useEffectEvent((e: KeyboardEvent) => {
		if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target) || logOpen)
			return
		const k = e.key.toLowerCase()
		if (k === "s") library.toggleWatched(film)
		else if (k === "h") library.toggleLiked(film)
		else if (k === "w") library.toggleWatchlist(film)
		else if (k === "l") openLog()
		else if (/^[0-5]$/.test(k))
			library.rate(film, k === "0" ? null : Number(k) * 2)
		else return
		e.preventDefault()
	})

	useEffect(() => {
		const handler = (e: KeyboardEvent) => onKey(e)
		window.addEventListener("keydown", handler)
		return () => window.removeEventListener("keydown", handler)
	}, [])

	const toggles = [
		{
			key: "S",
			label: watched ? "Watched" : "Watch",
			icon: Eye,
			on: watched,
			run: () => library.toggleWatched(film),
		},
		{
			key: "H",
			label: liked ? "Liked" : "Like",
			icon: Heart,
			on: liked,
			run: () => library.toggleLiked(film),
		},
		{
			key: "W",
			label: "Watchlist",
			icon: Clock,
			on: queued,
			run: () => library.toggleWatchlist(film),
		},
	]

	return (
		<div className="border border-rule">
			<div className="grid grid-cols-3 divide-x divide-border">
				{toggles.map((t) => (
					<button
						key={t.key}
						type="button"
						aria-pressed={t.on}
						onClick={t.run}
						title={`${t.label} (${t.key})`}
						className={cn(
							"group flex flex-col items-center gap-1.5 py-4 text-sm transition-colors duration-200",
							t.on ? "bg-foreground text-background" : "hover:bg-accent"
						)}
					>
						<t.icon
							className={cn(
								"size-5 transition-transform duration-300 group-active:scale-90",
								t.on && t.icon === Heart && "fill-primary text-primary",
								t.on && "scale-110"
							)}
						/>
						<span className="flex items-center gap-2">
							{t.label}
							<Kbd>{t.key}</Kbd>
						</span>
					</button>
				))}
			</div>

			<div className="flex items-center justify-between gap-4 border-t border-rule px-4 py-4">
				<div>
					<p className="label-caps text-muted-foreground">
						{rating ? "Your rating" : "Rate"}
					</p>
					<p className="mt-0.5 hidden label-caps text-muted-foreground/70 lg:block">
						Keys 1–5, 0 clears
					</p>
				</div>
				<StarRating
					value={rating}
					onChange={(v) => library.rate(film, v)}
					size="lg"
					label={`Rate ${film.title}`}
				/>
			</div>

			<div className="grid grid-cols-2 border-t border-rule">
				<Button
					className="h-12 justify-between rounded-none px-4"
					onClick={() => openLog()}
				>
					<span className="flex items-center gap-2">
						<PenLine /> {watched ? "Log again" : "Review or log"}
					</span>
					<Kbd>L</Kbd>
				</Button>
				<ListMenu film={film}>
					<Button
						variant="ghost"
						className="h-12 justify-start rounded-none px-4"
					>
						<ListPlus /> Add to list
					</Button>
				</ListMenu>
			</div>

			{logs.length > 0 && (
				<div className="border-t border-rule px-4 py-3">
					<p className="mb-2 label-caps text-muted-foreground">Your diary</p>
					<ul className="space-y-1">
						{logs.map((log) => (
							<li key={log.id}>
								<button
									type="button"
									onClick={() => openLog(log)}
									className="flex w-full items-center justify-between gap-3 py-1 text-left text-sm hover:text-primary"
								>
									<span className="font-mono text-xs tabular-nums">
										{new Date(log.watchedOn).toLocaleDateString("en-GB", {
											day: "2-digit",
											month: "short",
											year: "numeric",
										})}
										{log.rewatch && (
											<span className="text-muted-foreground"> · rewatch</span>
										)}
									</span>
									<span className="flex items-center gap-2">
										{log.liked && (
											<Heart className="size-3 fill-primary text-primary" />
										)}
										<StarRating value={log.rating} size="sm" />
									</span>
								</button>
							</li>
						))}
					</ul>
				</div>
			)}

			<LogDialog
				open={logOpen}
				onOpenChange={setLogOpen}
				film={film}
				initial={editing}
			/>
		</div>
	)
}
