import { cn } from "@/lib/utils"

interface MediaRatingProps {
	average?: number
	count?: number
	className?: string
}

/** Compact numeric rating: a red tick and a tabular figure. */
export const MediaRating: React.FC<MediaRatingProps> = ({
	average,
	count,
	className,
}) => {
	if (!average) return null

	return (
		<span
			className={cn(
				"inline-flex items-center gap-1.5 font-mono text-xs tabular-nums",
				className
			)}
			title={count ? `${count.toLocaleString("en-US")} votes` : undefined}
		>
			<span aria-hidden className="inline-block size-1.5 bg-primary" />
			{average.toFixed(1)}
		</span>
	)
}
