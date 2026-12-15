import type { Metadata } from "next"

import { pages } from "@/config"
import { TrendList } from "@/components/trend-list"

export const metadata: Metadata = {
	title: "Trending Movies",
	description: pages.trending.movie.description,
}

export default async function Page({
	searchParams,
}: PageProps<"/trending/movie">) {
	const { page } = await searchParams

	return (
		<TrendList
			type="movie"
			time="day"
			title="Trending films"
			description={pages.trending.movie.description}
			page={typeof page === "string" ? page : "1"}
		/>
	)
}
