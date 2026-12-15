import type { Metadata } from "next"

import { pages } from "@/config"
import { MovieList } from "@/components/movie/movie-list"

export const metadata: Metadata = {
	title: "Now Playing",
	description: pages.movie.nowPlaying.description,
}

export default async function Page({
	searchParams,
}: PageProps<"/movie/now-playing">) {
	const { page } = await searchParams

	return (
		<MovieList
			list="now_playing"
			page={typeof page === "string" ? page : "1"}
			title="Now playing"
			description={pages.movie.nowPlaying.description}
		/>
	)
}
