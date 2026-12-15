"use client"

import { useId, useState } from "react"

import { cn } from "@/lib/utils"

interface StarRatingProps {
	/** Half-star units 1–10, or null */
	value: number | null
	onChange?: (value: number | null) => void
	size?: "sm" | "md" | "lg"
	className?: string
	label?: string
}

const sizes = { sm: "size-4", md: "size-6", lg: "size-8" }

function Star({ fill, className }: { fill: 0 | 0.5 | 1; className?: string }) {
	const id = useId()
	return (
		<svg viewBox="0 0 24 24" className={className} aria-hidden>
			<defs>
				<clipPath id={id}>
					<rect x="0" y="0" width={24 * fill} height="24" />
				</clipPath>
			</defs>
			<path
				d="M12 2.5l2.94 6.26 6.81.78-5.06 4.66 1.38 6.73L12 17.5l-6.07 3.43 1.38-6.73L2.25 9.54l6.81-.78z"
				className="fill-muted stroke-none"
			/>
			<path
				d="M12 2.5l2.94 6.26 6.81.78-5.06 4.66 1.38 6.73L12 17.5l-6.07 3.43 1.38-6.73L2.25 9.54l6.81-.78z"
				className="fill-primary"
				clipPath={`url(#${id})`}
			/>
		</svg>
	)
}

/**
 * Half-star rating. Hover the left/right half of a star, click to set,
 * click the current value again to clear. Arrow keys step by half a star.
 */
export function StarRating({
	value,
	onChange,
	size = "md",
	className,
	label = "Rating",
}: StarRatingProps) {
	const [hover, setHover] = useState<number | null>(null)
	const shown = hover ?? value ?? 0
	const readOnly = !onChange

	const set = (units: number | null) =>
		onChange?.(units === value ? null : units)

	return (
		<div
			role={readOnly ? "img" : "slider"}
			aria-label={label}
			aria-valuemin={readOnly ? undefined : 0}
			aria-valuemax={readOnly ? undefined : 5}
			aria-valuenow={readOnly ? undefined : (value ?? 0) / 2}
			aria-valuetext={value ? `${value / 2} out of 5 stars` : "Not rated"}
			tabIndex={readOnly ? undefined : 0}
			onKeyDown={(e) => {
				if (readOnly) return
				if (e.key === "ArrowRight" || e.key === "ArrowUp") {
					e.preventDefault()
					onChange?.(Math.min(10, (value ?? 0) + 1))
				} else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
					e.preventDefault()
					const next = (value ?? 0) - 1
					onChange?.(next > 0 ? next : null)
				} else if (e.key === "Backspace" || e.key === "Delete") {
					onChange?.(null)
				}
			}}
			onMouseLeave={() => setHover(null)}
			className={cn(
				"inline-flex items-center outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
				!readOnly && "cursor-pointer",
				className
			)}
		>
			{[1, 2, 3, 4, 5].map((star) => {
				const full = star * 2
				const fill = shown >= full ? 1 : shown === full - 1 ? 0.5 : 0
				return (
					<span key={star} className="relative">
						<Star
							fill={fill as 0 | 0.5 | 1}
							className={cn(
								sizes[size],
								"transition-transform duration-150",
								hover && fill > 0 && "scale-110"
							)}
						/>
						{!readOnly && (
							<>
								<button
									type="button"
									tabIndex={-1}
									aria-label={`${star - 0.5} stars`}
									className="absolute inset-y-0 left-0 w-1/2"
									onMouseEnter={() => setHover(full - 1)}
									onClick={() => set(full - 1)}
								/>
								<button
									type="button"
									tabIndex={-1}
									aria-label={`${star} stars`}
									className="absolute inset-y-0 right-0 w-1/2"
									onMouseEnter={() => setHover(full)}
									onClick={() => set(full)}
								/>
							</>
						)}
					</span>
				)
			})}
		</div>
	)
}
