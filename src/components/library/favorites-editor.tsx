"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Plus, X } from "lucide-react"

import { tmdbImage } from "@/tmdb/utils"
import { useLibrary } from "@/components/library/library-provider"
import { FilmPicker } from "@/components/library/film-picker"

export type FavoriteFilm = {
	id: number
	title: string
	posterPath: string | null
}

/** The four favourite slots. Click an empty slot to pick; hover a filled one to clear. */
export function FavoritesEditor({ films }: { films: (FavoriteFilm | null)[] }) {
	const library = useLibrary()
	const [slots, setSlots] = useState(films)
	const [picking, setPicking] = useState<number | null>(null)

	const [last, setLast] = useState(films)
	if (last !== films) {
		setLast(films)
		setSlots(films)
	}

	return (
		<>
			<ol className="grid grid-cols-4 gap-3 md:gap-5">
				{slots.map((film, i) => (
					<li key={i} className="group relative">
						{film ? (
							<>
								<Link
									href={`/movie/${film.id}`}
									className="relative block aspect-poster overflow-hidden bg-muted"
								>
									{film.posterPath && (
										<Image
											src={tmdbImage.poster(film.posterPath, "w342")}
											alt={film.title}
											fill
											unoptimized
											className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
										/>
									)}
								</Link>
								<button
									type="button"
									aria-label={`Remove ${film.title} from favourites`}
									onClick={() => {
										setSlots((s) => s.map((f, j) => (j === i ? null : f)))
										void library.setFavorite(i, null)
									}}
									className="absolute top-2 right-2 grid size-7 place-items-center bg-background/90 opacity-0 backdrop-blur transition group-hover:opacity-100 hover:bg-primary hover:text-primary-foreground focus-visible:opacity-100"
								>
									<X className="size-3.5" />
								</button>
							</>
						) : (
							<button
								type="button"
								onClick={() => setPicking(i)}
								className="grid aspect-poster w-full place-items-center border border-dashed border-border text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
							>
								<span className="flex flex-col items-center gap-1">
									<Plus className="size-5" />
									<span className="label-caps">Add</span>
								</span>
							</button>
						)}
						<span className="mt-2 block label-caps text-muted-foreground tabular-nums">
							0{i + 1}
						</span>
					</li>
				))}
			</ol>
			<FilmPicker
				open={picking !== null}
				onOpenChange={(o) => !o && setPicking(null)}
				title={`Favourite #${(picking ?? 0) + 1}`}
				chosen={slots.filter(Boolean).map((f) => f!.id)}
				onPick={async (hit) => {
					if (picking === null) return
					const film = { id: hit.id, title: hit.title, posterPath: hit.image }
					setSlots((s) =>
						s.map((f, j) =>
							j === picking ? film : f?.id === hit.id ? null : f
						)
					)
					await library.setFavorite(picking, { id: hit.id, title: hit.title })
				}}
			/>
		</>
	)
}
