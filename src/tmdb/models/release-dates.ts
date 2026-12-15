export type ReleaseDate = {
	certification: string
	iso_639_1: string
	note: string
	release_date: string
	type: number
}

export type GetReleaseDatesResponse = {
	results: { iso_3166_1: string; release_dates: ReleaseDate[] }[]
}

export type ExternalIds = {
	imdb_id?: string | null
	wikidata_id?: string | null
	facebook_id?: string | null
	instagram_id?: string | null
	twitter_id?: string | null
}
