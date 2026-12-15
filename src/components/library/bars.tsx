import { cn } from "@/lib/utils"

/** Vertical column chart: one series, red marks, recessive baseline, hover readout. */
export function Columns({
	data,
	label,
	className,
}: {
	data: { label: string; value: number; tip?: string }[]
	label: string
	className?: string
}) {
	const max = Math.max(1, ...data.map((d) => d.value))
	return (
		<figure className={cn("space-y-2", className)}>
			<div
				role="img"
				aria-label={label}
				className="flex h-32 items-end gap-[2px] border-b border-foreground/40"
			>
				{data.map((d) => (
					<div
						key={d.label}
						className="group relative flex h-full flex-1 items-end"
						title={d.tip ?? `${d.label}: ${d.value}`}
					>
						<div
							className="w-full bg-primary transition-[height,background-color] duration-500 group-hover:bg-foreground"
							style={{
								height: `${(d.value / max) * 100}%`,
								minHeight: d.value ? 2 : 0,
							}}
						/>
						<span className="pointer-events-none absolute -top-6 left-1/2 z-10 -translate-x-1/2 bg-foreground px-1.5 py-0.5 font-mono text-[0.625rem] whitespace-nowrap text-background tabular-nums opacity-0 transition-opacity group-hover:opacity-100">
							{d.tip ?? d.value}
						</span>
					</div>
				))}
			</div>
			<div className="flex gap-[2px]">
				{data.map((d) => (
					<span
						key={d.label}
						className="flex-1 text-center label-caps text-[0.625rem] text-muted-foreground"
					>
						{d.label}
					</span>
				))}
			</div>
		</figure>
	)
}

/** Ranked horizontal bars with labels and counts — reads as a table too. */
export function RankBars({
	data,
	unit = "films",
}: {
	data: { label: string; value: number; href?: string }[]
	unit?: string
}) {
	const max = Math.max(1, ...data.map((d) => d.value))
	if (!data.length)
		return <p className="text-sm text-muted-foreground">Not enough data yet.</p>
	return (
		<ol className="space-y-2.5">
			{data.map((d) => (
				<li
					key={d.label}
					className="group"
					title={`${d.label}: ${d.value} ${unit}`}
				>
					<div className="flex items-baseline justify-between gap-3 text-sm">
						<span className="truncate">{d.label}</span>
						<span className="font-mono text-xs text-muted-foreground tabular-nums">
							{d.value}
						</span>
					</div>
					<div className="mt-1 h-1 bg-muted">
						<div
							className="h-full bg-primary transition-colors group-hover:bg-foreground"
							style={{ width: `${(d.value / max) * 100}%` }}
						/>
					</div>
				</li>
			))}
		</ol>
	)
}
