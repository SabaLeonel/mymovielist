import type { Movie } from "@/tmdb/models"

import { MediaTile } from "@/components/media/media-tile"

export const MovieCard: React.FC<Movie & { priority?: boolean }> = ({
	id,
	poster_path,
	title,
	vote_average,
	vote_count,
	release_date,
	priority,
}) => {
	const year = release_date ? new Date(release_date).getFullYear() : undefined

	return (
		<MediaTile
			href={`/movie/${id}`}
			image={poster_path}
			title={title}
			rating={vote_average}
			votes={vote_count}
			meta={year ?? "TBA"}
			priority={priority}
			film={{ id, title }}
		/>
	)
}
