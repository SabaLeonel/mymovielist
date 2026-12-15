import type { Metadata } from "next"

import { pages } from "@/config"
import { PersonList } from "@/components/person/person-list"

export const metadata: Metadata = {
	title: "Popular People",
	description: pages.people.popular.description,
}

export default async function Page({
	searchParams,
}: PageProps<"/person/popular">) {
	const { page } = await searchParams

	return (
		<PersonList
			list="popular"
			page={typeof page === "string" ? page : "1"}
			title="Popular people"
			description={pages.people.popular.description}
		/>
	)
}
