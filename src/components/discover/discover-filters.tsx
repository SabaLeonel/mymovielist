"use client"

import { SlidersHorizontal } from "lucide-react"

import type { Genre } from "@/tmdb/models/commons"
import { useFilters } from "@/hooks"
import { Button } from "@/components/ui/button"
import {
	Sheet,
	SheetClose,
	SheetContent,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet"
import { DiscoverFilterDate } from "@/components/discover/discover-filter-date"
import { DiscoverFilterGenre } from "@/components/discover/discover-filter-genre"

interface DiscoverFiltersProps {
	type: "movie"
	genres: Genre[]
}

export const DiscoverFilters: React.FC<DiscoverFiltersProps> = ({
	type,
	genres,
}) => {
	const { count, getFilter, setFilter, saveFilters, clearFilters } =
		useFilters(type)

	return (
		<Sheet>
			<SheetTrigger asChild>
				<Button variant="outline">
					<SlidersHorizontal /> Filters
					{count > 0 && (
						<span className="ml-1 grid size-5 place-items-center bg-primary font-mono text-[0.6875rem] text-primary-foreground">
							{count}
						</span>
					)}
				</Button>
			</SheetTrigger>

			<SheetContent className="w-full gap-0 border-rule sm:max-w-md">
				<SheetHeader className="border-b border-rule px-6 py-6">
					<SheetTitle className="text-3xl font-semibold tracking-[-0.03em]">
						Filters
					</SheetTitle>
					<SheetDescription>
						Narrow the catalogue by genre and release date.
					</SheetDescription>
				</SheetHeader>

				<div className="flex-1 space-y-10 overflow-y-auto px-6 py-8">
					<DiscoverFilterGenre
						genres={genres}
						value={getFilter("with_genres")}
						onChange={(value) => setFilter({ with_genres: value })}
					/>

					<div className="grid grid-cols-2 gap-3">
						<DiscoverFilterDate
							id="release-from"
							label="Released from"
							value={getFilter("primary_release_date.gte")}
							max={getFilter("primary_release_date.lte")}
							onChange={(value) =>
								setFilter({ "primary_release_date.gte": value })
							}
						/>
						<DiscoverFilterDate
							id="release-to"
							label="Released to"
							value={getFilter("primary_release_date.lte")}
							min={getFilter("primary_release_date.gte")}
							onChange={(value) =>
								setFilter({ "primary_release_date.lte": value })
							}
						/>
					</div>
				</div>

				<SheetFooter className="grid grid-cols-2 gap-2 border-t border-rule px-6 py-5">
					<Button variant="outline" onClick={clearFilters}>
						Clear
					</Button>
					<SheetClose asChild>
						<Button onClick={saveFilters}>Apply</Button>
					</SheetClose>
				</SheetFooter>
			</SheetContent>
		</Sheet>
	)
}
