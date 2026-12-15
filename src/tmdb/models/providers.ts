export type WatchProvider = {
	logo_path: string
	provider_id: number
	provider_name: string
	display_priority: number
	display_priorities?: Record<string, number>
}

export type WatchProviderRegion = {
	link: string
	flatrate?: WatchProvider[]
	rent?: WatchProvider[]
	buy?: WatchProvider[]
	free?: WatchProvider[]
	ads?: WatchProvider[]
}

export type GetWatchProvidersResponse = {
	results: Record<string, WatchProviderRegion>
}
