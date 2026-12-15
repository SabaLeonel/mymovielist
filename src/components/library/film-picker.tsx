"use client"

import { useState } from "react"
import Image from "next/image"
import { Check, Loader2, Search } from "lucide-react"

import type { SearchHit } from "@/app/api/search/route"
import { tmdbImage } from "@/tmdb/utils"
import { useFilmSearch } from "@/hooks/useFilmSearch"
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog"

interface FilmPickerProps {
	open: boolean
	onOpenChange: (open: boolean) => void
	title: string
	onPick: (hit: SearchHit) => void | Promise<void>
	/** Ids to show as already chosen */
	chosen?: number[]
	/** Keep the dialog open after a pick (for adding several films). */
	multiple?: boolean
}

/** Search TMDB and pick a film. Keyboard: ↑↓ to move, ↵ to pick. */
export function FilmPicker({
	open,
	onOpenChange,
	title,
	onPick,
	chosen = [],
	multiple,
}: FilmPickerProps) {
	const [query, setQuery] = useState("")
	const [active, setActive] = useState(0)
	const { results, loading } = useFilmSearch(query, "movie")

	const [lastLen, setLastLen] = useState(results.length)
	if (lastLen !== results.length) {
		setLastLen(results.length)
		setActive(0)
	}

	const pick = async (hit?: SearchHit) => {
		if (!hit) return
		await onPick(hit)
		if (!multiple) {
			onOpenChange(false)
			setQuery("")
		}
	}

	return (
		<Dialog
			open={open}
			onOpenChange={(o) => {
				onOpenChange(o)
				if (!o) setQuery("")
			}}
		>
			<DialogContent className="top-[12vh] translate-y-0 gap-0 p-0 sm:max-w-xl">
				<DialogHeader className="border-b border-rule px-5 pt-5 pb-3 text-left">
					<DialogTitle className="label-caps text-primary">{title}</DialogTitle>
					<DialogDescription className="sr-only">
						Search for a film
					</DialogDescription>
					<div className="relative mt-2 flex items-center">
						<Search className="absolute left-0 size-5 text-muted-foreground" />
						<input
							autoFocus
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === "ArrowDown") {
									e.preventDefault()
									setActive((a) => Math.min(a + 1, results.length - 1))
								} else if (e.key === "ArrowUp") {
									e.preventDefault()
									setActive((a) => Math.max(a - 1, 0))
								} else if (e.key === "Enter") {
									e.preventDefault()
									void pick(results[active])
								}
							}}
							placeholder="Search for a film…"
							className="h-12 w-full bg-transparent pl-8 text-xl tracking-tight outline-none"
						/>
						{loading && (
							<Loader2 className="size-4 animate-spin text-muted-foreground" />
						)}
					</div>
				</DialogHeader>
				<ul className="max-h-[55vh] overflow-y-auto py-1" role="listbox">
					{!query && (
						<li className="px-5 py-6 text-sm text-muted-foreground">
							Start typing a title.
						</li>
					)}
					{results.map((hit, i) => {
						const isChosen = chosen.includes(hit.id)
						return (
							<li key={hit.id} role="option" aria-selected={i === active}>
								<button
									type="button"
									onMouseEnter={() => setActive(i)}
									onClick={() => pick(hit)}
									className={`flex w-full items-center gap-3 px-5 py-2 text-left ${i === active ? "bg-accent" : ""}`}
								>
									<span className="relative h-12 w-8 shrink-0 overflow-hidden bg-muted">
										{hit.image && (
											<Image
												src={tmdbImage.poster(hit.image, "w92")}
												alt=""
												fill
												unoptimized
												className="object-cover"
											/>
										)}
									</span>
									<span className="min-w-0 flex-1">
										<span className="block truncate font-medium">
											{hit.title}
										</span>
										<span className="label-caps text-muted-foreground">
											{hit.subtitle}
										</span>
									</span>
									{isChosen && <Check className="size-4 text-primary" />}
								</button>
							</li>
						)
					})}
				</ul>
			</DialogContent>
		</Dialog>
	)
}
