import { Input } from "@/components/ui/input"

interface DiscoverFilterDateProps {
	id: string
	value?: string
	min?: string
	max?: string
	label: string
	onChange: (value: string) => void
}

/** Native date input — keyboard friendly and needs no date library. */
export const DiscoverFilterDate: React.FC<DiscoverFilterDateProps> = ({
	id,
	value,
	label,
	min = "1900-01-01",
	max = "2050-12-31",
	onChange,
}) => {
	// Older URLs stored dates as yyyy/MM/dd
	const normalized = value?.replaceAll("/", "-") ?? ""

	return (
		<div className="space-y-2">
			<label htmlFor={id} className="block label-caps text-muted-foreground">
				{label}
			</label>
			<Input
				id={id}
				type="date"
				value={normalized}
				min={min.replaceAll("/", "-")}
				max={max.replaceAll("/", "-")}
				onChange={(e) => onChange(e.target.value)}
				className="h-11 rounded-none font-mono tabular-nums"
			/>
		</div>
	)
}
