"use client"

import { createContext, use, useCallback, useMemo, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { toast } from "sonner"

import type {
	ActionResult,
	FilmRef,
	LibrarySnapshot,
} from "@/lib/library-types"
import * as actions from "@/server/actions/library"

const EMPTY: LibrarySnapshot = {
	watched: [],
	liked: [],
	watchlist: [],
	ratings: {},
	favorites: [null, null, null, null],
	lists: [],
}

type State = {
	watched: Set<number>
	liked: Set<number>
	watchlist: Set<number>
	ratings: Map<number, number>
	favorites: (number | null)[]
	lists: LibrarySnapshot["lists"]
}

const fromSnapshot = (s: LibrarySnapshot): State => ({
	watched: new Set(s.watched),
	liked: new Set(s.liked),
	watchlist: new Set(s.watchlist),
	ratings: new Map(Object.entries(s.ratings).map(([k, v]) => [Number(k), v])),
	favorites: s.favorites,
	lists: s.lists,
})

const toggled = (set: Set<number>, id: number, on: boolean) => {
	const next = new Set(set)
	if (on) next.add(id)
	else next.delete(id)
	return next
}

type LibraryApi = ReturnType<typeof useLibraryApi>
const LibraryContext = createContext<LibraryApi | null>(null)

export function LibraryProvider({
	snapshot,
	signedIn,
	children,
}: {
	snapshot: LibrarySnapshot | null
	signedIn: boolean
	children: React.ReactNode
}) {
	const api = useLibraryApi(snapshot ?? EMPTY, signedIn)
	return <LibraryContext value={api}>{children}</LibraryContext>
}

export function useLibrary() {
	const ctx = use(LibraryContext)
	if (!ctx) throw new Error("useLibrary must be used inside <LibraryProvider>")
	return ctx
}

function useLibraryApi(snapshot: LibrarySnapshot, signedIn: boolean) {
	const router = useRouter()
	const pathname = usePathname()
	const [state, setState] = useState(() => fromSnapshot(snapshot))

	// Server re-renders (after revalidation) hand us a fresh snapshot: adopt it.
	const [lastSnapshot, setLastSnapshot] = useState(snapshot)
	if (lastSnapshot !== snapshot) {
		setLastSnapshot(snapshot)
		setState(fromSnapshot(snapshot))
	}

	const requireAuth = useCallback(() => {
		if (signedIn) return true
		toast("Sign in to keep track of films", {
			action: {
				label: "Sign in",
				onClick: () =>
					router.push(
						`/auth/sign-in?callbackUrl=${encodeURIComponent(pathname)}`
					),
			},
		})
		return false
	}, [signedIn, router, pathname])

	/** Apply a change locally, run the action, roll back if it fails. */
	const mutate = useCallback(
		async <T,>(
			apply: (s: State) => State,
			run: () => Promise<ActionResult<T>>
		) => {
			let previous: State | undefined
			setState((s) => {
				previous = s
				return apply(s)
			})
			const result = await run()
			if (!result.ok) {
				if (previous) setState(previous)
				toast.error(result.error)
			}
			return result
		},
		[]
	)

	return useMemo(() => {
		const isWatched = (id: number) => state.watched.has(id)
		const isLiked = (id: number) => state.liked.has(id)
		const inWatchlist = (id: number) => state.watchlist.has(id)
		const ratingOf = (id: number) => state.ratings.get(id) ?? null

		const setWatchlist = async (film: FilmRef, on: boolean, silent = false) => {
			if (!requireAuth()) return
			const result = await mutate(
				(s) => ({ ...s, watchlist: toggled(s.watchlist, film.id, on) }),
				() => actions.setWatchlist(film.id, on)
			)
			if (result.ok && !silent) {
				toast(on ? `Added to your watchlist` : `Removed from your watchlist`, {
					description: film.title,
					action: {
						label: "Undo",
						onClick: () => void setWatchlist(film, !on, true),
					},
				})
			}
		}

		const markWatched = (s: State, id: number) => ({
			...s,
			watched: toggled(s.watched, id, true),
			watchlist: toggled(s.watchlist, id, false),
		})

		return {
			signedIn,
			lists: state.lists,
			favorites: state.favorites,
			isWatched,
			isLiked,
			inWatchlist,
			ratingOf,

			toggleWatched: async (film: FilmRef) => {
				if (!requireAuth()) return
				const on = !state.watched.has(film.id)
				await mutate(
					(s) =>
						on
							? markWatched(s, film.id)
							: {
									...s,
									watched: toggled(s.watched, film.id, false),
									liked: toggled(s.liked, film.id, false),
									ratings: new Map(
										[...s.ratings].filter(([k]) => k !== film.id)
									),
								},
					() => actions.setWatched(film.id, on)
				)
			},

			toggleLiked: async (film: FilmRef) => {
				if (!requireAuth()) return
				const on = !state.liked.has(film.id)
				await mutate(
					(s) => ({
						...(on ? markWatched(s, film.id) : s),
						liked: toggled(s.liked, film.id, on),
					}),
					() => actions.setLiked(film.id, on)
				)
			},

			rate: async (film: FilmRef, units: number | null) => {
				if (!requireAuth()) return
				await mutate(
					(s) => {
						const ratings = new Map(s.ratings)
						if (units) ratings.set(film.id, units)
						else ratings.delete(film.id)
						return { ...(units ? markWatched(s, film.id) : s), ratings }
					},
					() => actions.setRating(film.id, units)
				)
			},

			toggleWatchlist: (film: FilmRef) =>
				setWatchlist(film, !state.watchlist.has(film.id)),

			/** Reflect a saved diary entry without waiting for the server refresh. */
			applyLog: (
				filmId: number,
				{ rating, liked }: { rating: number | null; liked: boolean }
			) =>
				setState((s) => {
					const ratings = new Map(s.ratings)
					if (rating) ratings.set(filmId, rating)
					return {
						...markWatched(s, filmId),
						ratings,
						liked: toggled(s.liked, filmId, liked),
					}
				}),

			toggleInList: async (listId: string, film: FilmRef) => {
				if (!requireAuth()) return
				const list = state.lists.find((l) => l.id === listId)
				if (!list) return
				const on = !list.filmIds.includes(film.id)
				const result = await mutate(
					(s) => ({
						...s,
						lists: s.lists.map((l) =>
							l.id === listId
								? {
										...l,
										filmIds: on
											? [...l.filmIds, film.id]
											: l.filmIds.filter((x) => x !== film.id),
									}
								: l
						),
					}),
					() => actions.setInList(listId, film.id, on)
				)
				if (result.ok)
					toast(
						on ? `Added to “${list.title}”` : `Removed from “${list.title}”`,
						{ description: film.title }
					)
			},

			createList: async (title: string, film?: FilmRef) => {
				if (!requireAuth()) return null
				const result = await actions.createList({
					title,
					filmIds: film ? [film.id] : [],
				})
				if (!result.ok) {
					toast.error(result.error)
					return null
				}
				const created = result.data!
				setState((s) => ({
					...s,
					lists: [
						{
							id: created.id,
							title: created.title,
							filmIds: film ? [film.id] : [],
						},
						...s.lists,
					],
				}))
				toast(`Created “${created.title}”`, {
					action: {
						label: "Open",
						onClick: () => router.push(`/lists/${created.id}`),
					},
				})
				return created
			},

			setFavorite: async (position: number, film: FilmRef | null) => {
				if (!requireAuth()) return
				await mutate(
					(s) => {
						const favorites = s.favorites.map((f) =>
							film && f === film.id ? null : f
						)
						favorites[position] = film?.id ?? null
						return { ...s, favorites }
					},
					() => actions.setFavorite(position, film?.id ?? null)
				)
			},
		}
	}, [state, signedIn, requireAuth, mutate, router])
}
