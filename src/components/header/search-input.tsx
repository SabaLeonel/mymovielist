"use client"

import { Search } from "lucide-react"

import { openCommandPalette } from "@/components/library/command-palette"

/** Looks like a search field; opens the command palette (⌘K / “/”). */
export const SearchInput = () => (
	<button
		type="button"
		onClick={openCommandPalette}
		className="relative flex h-10 min-w-0 flex-1 items-center gap-2 border-b px-2 text-left text-sm text-muted-foreground transition-colors hover:border-foreground hover:text-foreground md:max-w-64"
		aria-label="Search films and people"
	>
		<Search className="size-4 shrink-0" />
		<span className="truncate">Search films, people…</span>
		<kbd className="ml-auto hidden shrink-0 border border-border px-1.5 font-mono text-[0.625rem] leading-4 sm:inline">
			⌘K
		</kbd>
	</button>
)
