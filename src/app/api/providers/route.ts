import { NextResponse, type NextRequest } from "next/server"

import { tmdb } from "@/tmdb/api"

export async function GET(request: NextRequest) {
	const region =
		request.nextUrl.searchParams.get("region")?.toUpperCase() ?? "US"
	if (!/^[A-Z]{2}$/.test(region))
		return NextResponse.json({ results: [] }, { status: 400 })
	const { results } = await tmdb.providers.movieProviders(region)
	return NextResponse.json(
		{
			results: results.toSorted(
				(a, b) =>
					(a.display_priorities?.[region] ?? a.display_priority) -
					(b.display_priorities?.[region] ?? b.display_priority)
			),
		},
		{ headers: { "Cache-Control": "public, max-age=3600" } }
	)
}
