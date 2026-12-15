import { cn } from "@/lib/utils"

interface PageHeaderProps {
	eyebrow?: React.ReactNode
	title: React.ReactNode
	description?: React.ReactNode
	actions?: React.ReactNode
	className?: string
}

/** Twelve-column page header: index label on the left, display type on the right. */
export function PageHeader({
	eyebrow,
	title,
	description,
	actions,
	className,
}: PageHeaderProps) {
	return (
		<header
			className={cn(
				"container border-b border-rule pt-12 pb-10 md:pt-20 md:pb-14",
				className
			)}
		>
			<div className="grid grid-cols-12 gap-x-5 gap-y-6">
				<p className="col-span-12 label-caps text-muted-foreground md:col-span-3 md:pt-3">
					{eyebrow}
				</p>
				<div className="col-span-12 md:col-span-9">
					<h1 className="animate-rise text-5xl leading-[0.92] font-semibold tracking-[-0.045em] text-balance md:text-7xl xl:text-8xl">
						{title}
					</h1>
					{description && (
						<p className="mt-6 max-w-2xl text-base leading-relaxed text-pretty text-muted-foreground md:text-lg">
							{description}
						</p>
					)}
					{actions && (
						<div className="mt-8 flex flex-wrap gap-2">{actions}</div>
					)}
				</div>
			</div>
		</header>
	)
}
