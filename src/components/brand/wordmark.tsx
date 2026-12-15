import { cn } from "@/lib/utils"

export function Wordmark({ className }: { className?: string }) {
	return (
		<span
			className={cn(
				"inline-flex items-center gap-2 text-[1.05rem] leading-none font-semibold tracking-[-0.03em]",
				className
			)}
		>
			<span aria-hidden className="inline-block size-3 bg-primary" />
			<span>
				mymovie<span className="text-muted-foreground">list</span>
			</span>
		</span>
	)
}
