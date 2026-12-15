import type { Metadata } from "next"

import { pages } from "@/config"
import { MovieList } from "@/components/movie/movie-list"

export const metadata: Metadata = {
	title: "Upcoming Movies",
	description: pages.movie.upcoming.description,
}

export default async function Page({
	searchParams,
}: PageProps<"/movie/upcoming">) {
	const { page } = await searchParams

	return (
		<MovieList
			list="upcoming"
			page={typeof page === "string" ? page : "1"}
			title="Upcoming"
			description={pages.movie.upcoming.description}
		/>
	)
}
