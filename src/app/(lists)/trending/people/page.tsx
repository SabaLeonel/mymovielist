import type { Metadata } from "next"

import { pages } from "@/config"
import { TrendList } from "@/components/trend-list"

export const metadata: Metadata = {
	title: "Trending People",
	description: pages.trending.people.description,
}

export default async function Page({
	searchParams,
}: PageProps<"/trending/people">) {
	const { page } = await searchParams

	return (
		<TrendList
			type="people"
			time="day"
			title="Trending people"
			description={pages.trending.people.description}
			page={typeof page === "string" ? page : "1"}
		/>
	)
}
