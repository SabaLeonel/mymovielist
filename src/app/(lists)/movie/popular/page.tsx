import type { Metadata } from "next"

import { pages } from "@/config"
import { MovieList } from "@/components/movie/movie-list"

export const metadata: Metadata = {
	title: "Popular Movies",
	description: pages.movie.popular.description,
}

export default async function Page({
	searchParams,
}: PageProps<"/movie/popular">) {
	const { page } = await searchParams

	return (
		<MovieList
			list="popular"
			page={typeof page === "string" ? page : "1"}
			title="Popular"
			description={pages.movie.popular.description}
		/>
	)
}
