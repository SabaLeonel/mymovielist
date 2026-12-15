import Image from "next/image"
import Link from "next/link"

import { cn } from "@/lib/utils"
import { tmdbImage } from "@/tmdb/utils"

/** The film fields the tiles below need. */
export type TileFilm = {
	id: number
	title: string
	posterPath: string | null
	year: number | null
}

export function Poster({
	film,
	size = "w185",
	className,
}: {
	film: Pick<TileFilm, "title" | "posterPath">
	size?: "w185" | "w500"
	className?: string
}) {
	return (
		<div
			className={cn(
				"relative aspect-poster overflow-hidden bg-muted",
				className
			)}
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

/** A grid of stat tiles; children are `StatTile`s. */
export function StatGrid({
	children,
	className,
}: {
	children: React.ReactNode
	className?: string
}) {
	return <dl className={cn("grid grid-cols-2 gap-2", className)}>{children}</dl>
}

/** A number with its label underneath, on a soft grey tile. */
export function StatTile({
	value,
	label,
}: {
	value: React.ReactNode
	label: string
}) {
	return (
		<div className="flex flex-col-reverse gap-1 bg-muted/50 px-4 py-4">
			<dt className="truncate text-sm text-muted-foreground">{label}</dt>
			<dd className="text-2xl font-semibold tracking-tight tabular-nums">
				{value}
			</dd>
		</div>
	)
}

/** A film with a small poster, an eyebrow label and a detail line. */
export function FilmTile({
	label,
	film,
	note,
}: {
	label?: string
	film: TileFilm | null
	note?: React.ReactNode
}) {
	if (!film) return null
	return (
		<Link
			href={`/movie/${film.id}`}
			className="group flex items-center gap-4 bg-muted/50 p-3 transition-colors hover:bg-muted"
		>
			<Poster film={film} className="w-14 shrink-0" />
			<div className="min-w-0">
				{label && <p className="label-caps text-muted-foreground">{label}</p>}
				<p
					className={cn(
						"truncate font-medium group-hover:text-primary",
						label && "mt-1"
					)}
				>
					{film.title}
				</p>
				<p className="text-sm text-muted-foreground tabular-nums">
					{film.year}
					{film.year && note ? " · " : null}
					{note}
				</p>
			</div>
		</Link>
	)
}

/** A row of posters with rank, title and a caption — e.g. top films. */
export function PosterRow({
	films,
	ranked = false,
	caption,
}: {
	films: TileFilm[]
	ranked?: boolean
	caption?: (film: TileFilm, index: number) => React.ReactNode
}) {
	return (
		<ol className="grid grid-cols-3 gap-4 sm:grid-cols-5">
			{films.map((f, n) => (
				<li key={f.id}>
					<Link href={`/movie/${f.id}`} className="group block">
						<Poster film={f} size="w500" />
						{ranked && (
							<p className="mt-2 label-caps text-primary tabular-nums">
								{String(n + 1).padStart(2, "0")}
							</p>
						)}
						<p
							className={cn(
								"truncate text-sm font-medium group-hover:text-primary",
								!ranked && "mt-2"
							)}
						>
							{f.title}
						</p>
						{caption?.(f, n)}
					</Link>
				</li>
			))}
		</ol>
	)
}
