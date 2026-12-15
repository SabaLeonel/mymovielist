import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { tmdb } from "@/tmdb/api"
import { ListGrid, pageLabel } from "@/components/list/list-grid"
import { PageHeader } from "@/components/page-header"
import { SearchResultCard } from "@/components/search-result-card"

export async function generateMetadata({
	searchParams,
}: PageProps<"/search">): Promise<Metadata> {
	const { q } = await searchParams
	return { title: typeof q === "string" ? `Search: ${q}` : "Search" }
}

export default async function Search({ searchParams }: PageProps<"/search">) {
	const { q, page } = await searchParams
	if (typeof q !== "string" || !q) redirect("/")

	const {
		results,
		page: currentPage,
		total_pages,
		total_results,
	} = await tmdb.search.multi({
		query: q,
		page: typeof page === "string" ? page : undefined,
	})

	const items = results.filter(
		(r) => r.media_type === "movie" || r.media_type === "person"
	)

	return (
		<>
			<PageHeader
				eyebrow={pageLabel(
					`Search · ${total_results.toLocaleString("en-US")} results`,
					items.length ? currentPage : undefined,
					total_pages
				)}
				title={<>“{q}”</>}
				description={
					items.length
						? undefined
						: "Nothing matched. Try a different spelling or a broader term."
				}
			/>
			{items.length > 0 && (
				<ListGrid currentPage={currentPage} totalPages={total_pages}>
					{items.map((result) => (
						<SearchResultCard
							key={`${result.media_type}-${result.id}`}
							media={result}
						/>
					))}
				</ListGrid>
			)}
		</>
	)
}
