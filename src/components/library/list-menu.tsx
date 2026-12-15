"use client"

import { useState } from "react"
import { Check, ListPlus, Plus, Star } from "lucide-react"

import type { FilmRef } from "@/lib/library-types"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover"
import { useLibrary } from "@/components/library/library-provider"

/** "Add to list" popover: toggle membership, create a list, or pin as a favourite. */
export function ListMenu({
	film,
	children,
}: {
	film: FilmRef
	children?: React.ReactNode
}) {
	const library = useLibrary()
	const [open, setOpen] = useState(false)
	const [title, setTitle] = useState("")
	const favIndex = library.favorites.indexOf(film.id)
	const freeSlot = library.favorites.indexOf(null)

	return (
		<Popover
			open={open}
			onOpenChange={(o) => {
				if (o && !library.signedIn) {
					void library.toggleWatchlist(film) // triggers the sign-in toast
					return
				}
				setOpen(o)
			}}
		>
			<PopoverTrigger asChild>
				{children ?? (
					<Button variant="outline">
						<ListPlus /> Add to list
					</Button>
				)}
			</PopoverTrigger>
			<PopoverContent
				align="start"
				className="w-72 rounded-none border-rule p-0 shadow-none"
			>
				<button
					type="button"
					disabled={favIndex < 0 && freeSlot < 0}
					onClick={() =>
						library.setFavorite(
							favIndex >= 0 ? favIndex : freeSlot,
							favIndex >= 0 ? null : film
						)
					}
					className="flex w-full items-center justify-between border-b border-border px-4 py-3 text-left text-sm hover:bg-accent disabled:opacity-40"
				>
					<span className="flex items-center gap-2">
						<Star
							className={cn(
								"size-4",
								favIndex >= 0 && "fill-primary text-primary"
							)}
						/>
						{favIndex >= 0 ? "Remove from favourites" : "Add to favourites"}
					</span>
					<span className="label-caps text-muted-foreground tabular-nums">
						{library.favorites.filter(Boolean).length}/4
					</span>
				</button>

				<p className="px-4 pt-3 pb-1 label-caps text-muted-foreground">
					Your lists
				</p>
				<ul className="max-h-64 overflow-y-auto">
					{library.lists.length === 0 && (
						<li className="px-4 py-2 text-sm text-muted-foreground">
							No lists yet.
						</li>
					)}
					{library.lists.map((list) => {
						const has = list.filmIds.includes(film.id)
						return (
							<li key={list.id}>
								<button
									type="button"
									onClick={() => library.toggleInList(list.id, film)}
									className="flex w-full items-center justify-between gap-3 px-4 py-2 text-left text-sm hover:bg-accent"
								>
									<span className="truncate">{list.title}</span>
									<span className="flex items-center gap-2">
										<span className="label-caps text-muted-foreground tabular-nums">
											{list.filmIds.length}
										</span>
										<Check
											className={cn("size-4 text-primary", !has && "invisible")}
										/>
									</span>
								</button>
							</li>
						)
					})}
				</ul>

				<form
					className="flex gap-2 border-t border-border p-3"
					onSubmit={async (e) => {
						e.preventDefault()
						if (!title.trim()) return
						const created = await library.createList(title.trim(), film)
						if (created) setTitle("")
					}}
				>
					<Input
						value={title}
						onChange={(e) => setTitle(e.target.value)}
						placeholder="New list…"
						className="h-9 rounded-none"
					/>
					<Button
						type="submit"
						size="icon-sm"
						className="size-9"
						aria-label="Create list"
						disabled={!title.trim()}
					>
						<Plus />
					</Button>
				</form>
			</PopoverContent>
		</Popover>
	)
}
