import { cn, pad } from "@/lib/utils"

interface DetailSectionProps {
	index: number
	label: string
	aside?: React.ReactNode
	children: React.ReactNode
	className?: string
}

/** A numbered row on the 3 / 9 grid used across detail pages. */
export function DetailSection({
	index,
	label,
	aside,
	children,
	className,
}: DetailSectionProps) {
	return (
		<section
			className={cn("container border-t border-rule py-10 md:py-14", className)}
		>
			<div className="grid grid-cols-12 gap-x-5 gap-y-8">
				<div className="col-span-12 md:col-span-3">
					<h2 className="label-caps text-primary">
						{pad(index)} — {label}
					</h2>
					{aside && (
						<div className="mt-3 text-sm text-muted-foreground">{aside}</div>
					)}
				</div>
				<div className="col-span-12 min-w-0 md:col-span-9">{children}</div>
			</div>
		</section>
	)
}
