import Image from "next/image"

import type { Image as TmdbImage } from "@/tmdb/models"
import { tmdbImage } from "@/tmdb/utils"

export function MovieStills({
	images,
	title,
}: {
	images: TmdbImage[]
	title: string
}) {
	return (
		<ul className="grid grid-cols-2 gap-5 lg:grid-cols-3">
			{images.map((img, i) => (
				<li
					key={img.file_path}
					className={i === 0 ? "col-span-2 lg:row-span-2" : undefined}
				>
					<a
						href={tmdbImage.backdrop(img.file_path, "original")}
						target="_blank"
						rel="noreferrer"
						className="group relative block aspect-video overflow-hidden bg-muted"
					>
						<Image
							src={tmdbImage.backdrop(
								img.file_path,
								i === 0 ? "w1280" : "w780"
							)}
							alt={`${title} still ${i + 1}`}
							fill
							unoptimized
							className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
						/>
					</a>
				</li>
			))}
		</ul>
	)
}
