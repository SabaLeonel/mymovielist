import { api } from "@/tmdb/api/api"
import type { GetWatchProvidersResponse, WatchProvider } from "@/tmdb/models"

/** Streaming services available for movies in a region. */
const movieProviders = (region: string) =>
	api.fetcher<{ results: WatchProvider[] }>(
		{ endpoint: "watch/providers/movie", params: { watch_region: region } },
		{ next: { revalidate: 60 * 60 * 24 } }
	)

/** Regions TMDB has availability data for. */
const regions = () =>
	api.fetcher<{ results: { iso_3166_1: string; english_name: string }[] }>(
		{ endpoint: "watch/providers/regions" },
		{ next: { revalidate: 60 * 60 * 24 * 7 } }
	)

/** Where a single film can be watched (all regions). */
const forMovie = (id: number | string) =>
	api.fetcher<GetWatchProvidersResponse>(
		{ endpoint: `movie/${id}/watch/providers` },
		{ next: { revalidate: 60 * 60 * 12 } }
	)

export const providers = { movieProviders, regions, forMovie }
