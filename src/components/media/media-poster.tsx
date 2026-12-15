import type { ComponentProps } from "react"
import Image from "next/image"

import { tmdbImage, type PosterSize } from "@/tmdb/utils"
import { cn } from "@/lib/utils"

interface MediaPosterProps extends ComponentProps<"div"> {
	image?: string
	size?: PosterSize
	alt: string
	priority?: boolean
	sizes?: string
}

export const MediaPoster: React.FC<MediaPosterProps> = ({
	image,
	size = "w500",
	alt,
	className,
	priority,
	sizes,
	...props
}) => {
	const src = image ? tmdbImage.poster(image, size) : null

	return (
		<div
			className={cn(
				"relative aspect-poster w-full overflow-hidden bg-muted",
				className
			)}
			{...props}
		>
			{src ? (
				<Image
					className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
					src={src}
					alt={alt}
					priority={priority}
					sizes={sizes}
					unoptimized
					fill
				/>
			) : (
				<div className="grid size-full place-items-center p-4 text-center text-muted-foreground">
					<span className="label-caps">No image</span>
				</div>
			)}
		</div>
	)
}
