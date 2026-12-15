/** A compact snapshot of the signed-in user's library, shipped to the client. */
export type LibrarySnapshot = {
	watched: number[]
	liked: number[]
	watchlist: number[]
	ratings: Record<number, number>
	favorites: (number | null)[]
	lists: { id: string; title: string; filmIds: number[] }[]
}

/** Minimal film shape used when calling library actions from the client. */
export type FilmRef = { id: number; title: string }

export type ActionResult<T = undefined> =
	{ ok: true; data?: T } | { ok: false; error: string }
