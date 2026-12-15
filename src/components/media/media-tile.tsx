import Link from "next/link"

import { MediaPoster } from "@/components/media/media-poster"
import { MediaRating } from "@/components/media/media-rating"
import { TileActions, TileUserRating } from "@/components/library/tile-actions"

interface MediaTileProps {
	href: string
	image?: string
	title: string
	meta?: React.ReactNode
	rating?: number
	votes?: number
	priority?: boolean
	/** When set, shows watched / watchlist quick actions for this TMDB movie. */
	film?: { id: number; title: string }
}

/** Swiss-style card: image above, a hairline rule, then the caption. */
export const MediaTile: React.FC<MediaTileProps> = ({
	href,
	image,
	title,
	meta,
	rating,
	votes,
	priority,
	film,
}) => {
	return (
		<Link
			href={href}
			className="group block focus-visible:outline-2 focus-visible:outline-offset-4"
		>
			<div className="relative">
				<MediaPoster
					image={image}
					alt={title}
					priority={priority}
					sizes="(min-width: 1536px) 16vw, (min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
				/>
				{film && <TileActions film={film} />}
			</div>
			<div className="mt-3 flex items-start justify-between gap-3 border-t border-rule pt-2.5">
				<h3 className="line-clamp-2 text-sm leading-snug font-medium tracking-tight transition-colors group-hover:text-primary">
					{title}
				</h3>
				<MediaRating
					average={rating}
					count={votes}
					className="mt-0.5 shrink-0"
				/>
			</div>
			{(meta || film) && (
				<p className="mt-1.5 flex items-center justify-between gap-2 label-caps text-muted-foreground">
					<span className="truncate">{meta}</span>
					{film && <TileUserRating filmId={film.id} />}
				</p>
			)}
		</Link>
	)
}
