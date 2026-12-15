import { notFound } from "next/navigation"

import { tmdb } from "@/tmdb/api"
import { ListGrid, pageLabel } from "@/components/list/list-grid"
import { MovieCard } from "@/components/movie/movie-card"
import { PageHeader } from "@/components/page-header"
import { PersonCard } from "@/components/person/person-card"

interface TrendListProps {
	type: "movie" | "people"
	time: "day" | "week"
	page: string
	title?: string
	description?: string
}

export const TrendList = async ({
	type,
	time,
	page,
	title,
	description,
}: TrendListProps) => {
	const {
		results: trends,
		total_pages: totalPages,
		page: currentPage,
	} = await tmdb.trending[type]({
		time,
		page,
	})

	if (!trends?.length) notFound()

	return (
		<>
			<PageHeader
				eyebrow={pageLabel(
					`Trending · ${time === "day" ? "Today" : "This week"}`,
					currentPage,
					totalPages
				)}
				title={title}
				description={description}
			/>
			<ListGrid currentPage={currentPage} totalPages={totalPages}>
				{trends.map((item) =>
					item.media_type === "person" ? (
						<PersonCard key={item.id} {...item} />
					) : (
						<MovieCard key={item.id} {...item} />
					)
				)}
			</ListGrid>
		</>
	)
}
