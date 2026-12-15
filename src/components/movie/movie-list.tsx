import { cookies } from "next/headers"
import { notFound } from "next/navigation"

import { tmdb } from "@/tmdb/api"
import type { MovieListType } from "@/tmdb/api/types"
import { ListGrid, pageLabel } from "@/components/list/list-grid"
import { MovieCard } from "@/components/movie/movie-card"
import { PageHeader } from "@/components/page-header"

interface MovieListProps {
	list: MovieListType
	page: string
	title?: string
	description?: string
}

export const MovieList = async ({
	list,
	page,
	title,
	description,
}: MovieListProps) => {
	const region = (await cookies()).get("region")?.value ?? "US"

	const {
		results,
		total_pages: totalPages,
		page: currentPage,
	} = await tmdb.movie.list({
		region,
		list,
		page,
	})

	if (!results?.length) notFound()

	return (
		<>
			<PageHeader
				eyebrow={pageLabel("Movies", currentPage, totalPages)}
				title={title}
				description={description}
			/>
			<ListGrid currentPage={currentPage} totalPages={totalPages}>
				{results.map((movie, i) => (
					<MovieCard key={movie.id} {...movie} priority={i < 6} />
				))}
			</ListGrid>
		</>
	)
}
