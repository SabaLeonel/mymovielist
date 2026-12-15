import { NextResponse, type NextRequest } from "next/server"

import { tmdb } from "@/tmdb/api"

export type SearchHit = {
	id: number
	type: "movie" | "person"
	title: string
	image: string | null
	subtitle: string
}

/** Lightweight search for the command palette and film pickers. */
export async function GET(request: NextRequest) {
	const q = request.nextUrl.searchParams.get("q")?.trim()
	const type =
		request.nextUrl.searchParams.get("type") === "movie" ? "movie" : "multi"
	if (!q) return NextResponse.json({ results: [] })

	const hits: SearchHit[] =
		type === "movie"
			? (await tmdb.search.movies({ query: q })).results.map((m) => ({
					id: m.id,
					type: "movie" as const,
					title: m.title,
					image: m.poster_path ?? null,
					subtitle: m.release_date?.slice(0, 4) || "TBA",
				}))
			: (await tmdb.search.multi({ query: q })).results
					.filter((r) => r.media_type === "movie" || r.media_type === "person")
					.map((r) =>
						r.media_type === "person"
							? {
									id: r.id,
									type: "person" as const,
									title: r.name,
									image: r.profile_path ?? null,
									subtitle: r.known_for_department || "Person",
								}
							: {
									id: r.id,
									type: "movie" as const,
									title: r.title,
									image: r.poster_path ?? null,
									subtitle: r.release_date?.slice(0, 4) || "TBA",
								}
					)

	return NextResponse.json(
		{ results: hits.slice(0, 12) },
		{ headers: { "Cache-Control": "public, max-age=60, s-maxage=600" } }
	)
}
