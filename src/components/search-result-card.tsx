import type { MovieWithMediaType, PersonWithMediaType } from "@/tmdb/models"

import { MovieCard } from "@/components/movie/movie-card"
import { PersonCard } from "@/components/person/person-card"

interface SearchResultCardProps {
	media: MovieWithMediaType | PersonWithMediaType
}

export const SearchResultCard: React.FC<SearchResultCardProps> = ({
	media,
}) => {
	return media.media_type === "person" ? (
		<PersonCard {...media} />
	) : (
		<MovieCard {...media} />
	)
}
