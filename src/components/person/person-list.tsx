import { notFound } from "next/navigation"

import { tmdb } from "@/tmdb/api"
import type { PersonListType } from "@/tmdb/api/types"
import { ListGrid, pageLabel } from "@/components/list/list-grid"
import { PageHeader } from "@/components/page-header"
import { PersonCard } from "@/components/person/person-card"

interface PersonListProps {
	list: PersonListType
	page: string
	title?: string
	description?: string
}

export const PersonList = async ({
	list,
	page,
	title,
	description,
}: PersonListProps) => {
	const {
		results: people,
		total_pages: totalPages,
		page: currentPage,
	} = await tmdb.person.list({
		list,
		page,
	})

	if (!people?.length) notFound()

	return (
		<>
			<PageHeader
				eyebrow={pageLabel("People", currentPage, totalPages)}
				title={title}
				description={description}
			/>
			<ListGrid currentPage={currentPage} totalPages={totalPages}>
				{people.map((person) => (
					<PersonCard key={person.id} {...person} />
				))}
			</ListGrid>
		</>
	)
}
