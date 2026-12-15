import type { Metadata } from "next"

import { pages } from "@/config"
import { MovieList } from "@/components/movie/movie-list"

export const metadata: Metadata = {
	title: "Top Rated Movies",
	description: pages.movie.topRated.description,
}

export default async function Page({
	searchParams,
}: PageProps<"/movie/top-rated">) {
	const { page } = await searchParams

	return (
		<MovieList
			list="top_rated"
			page={typeof page === "string" ? page : "1"}
			title="Top rated"
			description={pages.movie.topRated.description}
		/>
	)
}
