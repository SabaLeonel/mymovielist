import type { Metadata } from "next"

import { tmdb } from "@/tmdb/api"
import type { SortByType } from "@/tmdb/api/types"
import { pages } from "@/config"
import { filterDiscoverParams } from "@/lib/utils"
import { DiscoverFilters } from "@/components/discover/discover-filters"
import { DiscoverSort } from "@/components/discover/discover-sort"
import { ListGrid, pageLabel } from "@/components/list/list-grid"
import { MovieCard } from "@/components/movie/movie-card"
import { PageHeader } from "@/components/page-header"

export const metadata: Metadata = {
	title: "Discover Movies",
	description: pages.movie.discover.description,
}

export default async function Discover({
	searchParams,
}: PageProps<"/movie/discover">) {
	const params = await searchParams

	const [
		{ results: movies, page: currentPage, total_pages: totalPages },
		{ genres },
	] = await Promise.all([
		tmdb.discover.movie({
			page: typeof params.page === "string" ? params.page : undefined,
			sort_by: params.sort_by as SortByType,
			...filterDiscoverParams(params),
		}),
		tmdb.genres.movie(),
	])

	return (
		<>
			<PageHeader
				eyebrow={pageLabel(
					"Movies",
					movies.length ? currentPage : undefined,
					totalPages
				)}
				title="Discover"
				description={pages.movie.discover.description}
				actions={
					<>
						<DiscoverFilters type="movie" genres={genres} />
						<DiscoverSort type="movie" />
					</>
				}
			/>

			{movies.length ? (
				<ListGrid currentPage={currentPage} totalPages={totalPages}>
					{movies.map((movie) => (
						<MovieCard key={movie.id} {...movie} />
					))}
				</ListGrid>
			) : (
				<div className="container py-24">
					<p className="text-2xl font-medium tracking-tight">
						No films match these filters.
					</p>
					<p className="mt-2 text-muted-foreground">
						Remove a genre or widen the date range.
					</p>
				</div>
			)}
		</>
	)
}
