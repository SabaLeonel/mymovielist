import { pad } from "@/lib/utils"

/** Numbered twelve-column section: index and title on the left, content on the right. */
export function Section({
	index,
	title,
	aside,
	children,
}: {
	index: number
	title: string
	aside?: React.ReactNode
	children: React.ReactNode
}) {
	return (
		<section className="grid grid-cols-12 gap-x-5 gap-y-6 border-t border-rule pt-6">
			<header className="col-span-12 md:col-span-3">
				<p className="label-caps text-primary tabular-nums">{pad(index)}</p>
				<h2 className="mt-1 text-xl font-semibold tracking-tight">{title}</h2>
				{aside && (
					<div className="mt-1 text-sm text-muted-foreground">{aside}</div>
				)}
			</header>
			<div className="col-span-12 md:col-span-9">{children}</div>
		</section>
	)
}
