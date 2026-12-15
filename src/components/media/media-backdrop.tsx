import type { ComponentProps } from "react"
import Image from "next/image"

import { tmdbImage, type BackdropSize } from "@/tmdb/utils"
import { cn } from "@/lib/utils"

interface MediaBackdropProps extends ComponentProps<"div"> {
	image?: string
	size?: BackdropSize
	alt: string
	priority?: boolean
}

export const MediaBackdrop: React.FC<MediaBackdropProps> = ({
	image,
	size = "w1280",
	alt,
	className,
	priority,
	...props
}) => {
	const src = image ? tmdbImage.backdrop(image, size) : null

	return (
		<div
			className={cn("relative size-full overflow-hidden bg-muted", className)}
			{...props}
		>
			{src ? (
				<Image
					className="object-cover"
					src={src}
					alt={alt}
					priority={priority}
					unoptimized
					fill
				/>
			) : (
				<div className="grid size-full place-items-center text-muted-foreground">
					<span className="label-caps">No image</span>
				</div>
			)}
		</div>
	)
}
