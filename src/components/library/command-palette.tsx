"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import {
	BarChart3,
	BookOpen,
	Clock,
	Compass,
	Flame,
	ListIcon,
	Loader2,
	Search,
	Settings,
	Shuffle,
	User,
} from "lucide-react"

import { tmdbImage } from "@/tmdb/utils"
import { useFilmSearch } from "@/hooks/useFilmSearch"
import {
	CommandDialog,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
	CommandSeparator,
	CommandShortcut,
} from "@/components/ui/command"
import { useLibrary } from "@/components/library/library-provider"

export function CommandPalette() {
	const router = useRouter()
	const library = useLibrary()
	const [open, setOpenState] = useState(false)
	const [query, setQuery] = useState("")
	const { results, loading } = useFilmSearch(query)

	const setOpen = (o: boolean) => {
		setOpenState(o)
		if (!o) setQuery("")
	}

	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			const typing =
				e.target instanceof HTMLElement &&
				(["INPUT", "TEXTAREA"].includes(e.target.tagName) ||
					e.target.isContentEditable)
			if (
				(e.key === "k" && (e.metaKey || e.ctrlKey)) ||
				(e.key === "/" && !typing)
			) {
				e.preventDefault()
				setOpenState((o) => !o)
			}
		}
		const onOpen = () => setOpenState(true)
		window.addEventListener("keydown", onKey)
		window.addEventListener("open-command-palette", onOpen)
		return () => {
			window.removeEventListener("keydown", onKey)
			window.removeEventListener("open-command-palette", onOpen)
		}
	}, [])

	const go = (href: string) => {
		setOpen(false)
		router.push(href)
	}

	const pages = [
		{ label: "Trending films", href: "/trending/movie", icon: Flame },
		{ label: "Discover", href: "/movie/discover", icon: Compass },
		...(library.signedIn
			? [
					{ label: "Diary", href: "/diary", icon: BookOpen },
					{ label: "Watchlist", href: "/watchlist", icon: Clock },
					{
						label: "Pick something from my watchlist",
						href: "/watchlist?pick=1",
						icon: Shuffle,
					},
					{ label: "Lists", href: "/lists", icon: ListIcon },
					{ label: "Profile & stats", href: "/profile", icon: BarChart3 },
					{ label: "Settings & import", href: "/settings", icon: Settings },
				]
			: [{ label: "Sign in", href: "/auth/sign-in", icon: User }]),
	]
	const q = query.trim().toLowerCase()
	const matchingPages = pages.filter(
		(p) => !q || p.label.toLowerCase().includes(q)
	)

	return (
		<CommandDialog
			open={open}
			onOpenChange={setOpen}
			title="Search"
			description="Search films and people, or jump to a page"
			shouldFilter={false}
			className="top-[12vh] translate-y-0 rounded-none border border-rule p-0 shadow-none sm:max-w-2xl"
		>
			<CommandInput
				value={query}
				onValueChange={setQuery}
				placeholder="Search films, people, pages…"
				className="h-14 text-base"
			/>
			<CommandList className="max-h-[min(60vh,520px)]">
				{q &&
					!loading &&
					results.length === 0 &&
					matchingPages.length === 0 && (
						<CommandEmpty>No results for “{query}”.</CommandEmpty>
					)}

				{results.length > 0 && (
					<CommandGroup heading="Films & people">
						{results.map((hit) => (
							<CommandItem
								key={`${hit.type}-${hit.id}`}
								value={`${hit.type}-${hit.id}`}
								onSelect={() => go(`/${hit.type}/${hit.id}`)}
								className="gap-3 rounded-none py-2"
							>
								<span className="relative h-12 w-8 shrink-0 overflow-hidden bg-muted">
									{hit.image && (
										<Image
											src={
												hit.type === "person"
													? tmdbImage.profile(hit.image, "w185")
													: tmdbImage.poster(hit.image, "w92")
											}
											alt=""
											fill
											unoptimized
											className="object-cover"
										/>
									)}
								</span>
								<span className="min-w-0 flex-1">
									<span className="block truncate font-medium">
										{hit.title}
									</span>
									<span className="label-caps text-muted-foreground">
										{hit.subtitle}
									</span>
								</span>
								{hit.type === "movie" && library.isWatched(hit.id) && (
									<span className="label-caps text-primary">Seen</span>
								)}
								{hit.type === "movie" && library.inWatchlist(hit.id) && (
									<span className="label-caps text-muted-foreground">
										Queued
									</span>
								)}
							</CommandItem>
						))}
						<CommandItem
							value="see-all"
							onSelect={() =>
								go(`/search?q=${encodeURIComponent(query.trim())}`)
							}
							className="rounded-none"
						>
							<Search /> See all results for “{query.trim()}”
							<CommandShortcut>↵</CommandShortcut>
						</CommandItem>
					</CommandGroup>
				)}

				{loading && results.length === 0 && (
					<div className="flex items-center gap-2 px-4 py-6 text-sm text-muted-foreground">
						<Loader2 className="size-4 animate-spin" /> Searching…
					</div>
				)}

				{matchingPages.length > 0 && (
					<>
						{results.length > 0 && <CommandSeparator />}
						<CommandGroup heading="Go to">
							{matchingPages.map((p) => (
								<CommandItem
									key={p.href}
									value={p.href}
									onSelect={() => go(p.href)}
									className="rounded-none"
								>
									<p.icon /> {p.label}
								</CommandItem>
							))}
						</CommandGroup>
					</>
				)}
			</CommandList>
			<div className="flex items-center justify-between border-t border-border px-4 py-2.5 label-caps text-muted-foreground">
				<span>↑↓ navigate · ↵ open · esc close</span>
				<span>⌘K or / anywhere</span>
			</div>
		</CommandDialog>
	)
}

export function openCommandPalette() {
	window.dispatchEvent(new Event("open-command-palette"))
}
