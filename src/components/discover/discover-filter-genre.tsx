import type { Genre } from "@/tmdb/models/commons"
import { cn } from "@/lib/utils"
import { useMultiSelect } from "@/hooks/useMultiSelect"

interface DiscoverFilterGenreProps {
	value: string
	genres: Genre[]
	onChange: (value: string) => void
}

export const DiscoverFilterGenre: React.FC<DiscoverFilterGenreProps> = ({
	value,
	genres,
	onChange,
}) => {
	const { selection, toggleSelection } = useMultiSelect({
		value,
		logic: "and",
		onChange,
	})

	return (
		<fieldset className="space-y-3">
			<legend className="label-caps text-muted-foreground">Genres</legend>
			<div className="flex flex-wrap gap-1.5">
				{genres.map((genre) => {
					const active = selection.includes(genre.id)
					return (
						<button
							key={genre.id}
							type="button"
							aria-pressed={active}
							onClick={() => toggleSelection(genre.id)}
							className={cn(
								"border px-3 py-1.5 text-sm transition-colors",
								active
									? "border-foreground bg-foreground text-background"
									: "border-border hover:border-foreground"
							)}
						>
							{genre.name}
						</button>
					)
				})}
			</div>
		</fieldset>
	)
}
