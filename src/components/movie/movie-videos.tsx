"use client"

import { useState } from "react"
import Image from "next/image"
import { Play } from "lucide-react"

import type { Video } from "@/tmdb/models"
import { cn } from "@/lib/utils"

const thumb = (key: string) => `https://i.ytimg.com/vi/${key}/hqdefault.jpg`

export function MovieVideos({ videos }: { videos: Video[] }) {
	const [active, setActive] = useState<Video>(videos[0])
	const [playing, setPlaying] = useState(false)

	if (!active) return null

	return (
		<div className="space-y-5">
			<div className="relative aspect-video w-full overflow-hidden bg-foreground">
				{playing ? (
					<iframe
						className="absolute inset-0 size-full"
						src={`https://www.youtube-nocookie.com/embed/${active.key}?autoplay=1&rel=0`}
						title={active.name}
						allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
						allowFullScreen
					/>
				) : (
					<button
						type="button"
						onClick={() => setPlaying(true)}
						className="group absolute inset-0 size-full text-left"
						aria-label={`Play ${active.name}`}
					>
						<Image
							src={thumb(active.key)}
							alt=""
							fill
							unoptimized
							className="object-cover opacity-80 transition-opacity group-hover:opacity-100"
						/>
						<span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 bg-gradient-to-t from-black/80 to-transparent p-5 text-white md:p-8">
							<span>
								<span className="label-caps opacity-70">{active.type}</span>
								<span className="mt-1 block text-xl font-medium tracking-tight md:text-2xl">
									{active.name}
								</span>
							</span>
							<span className="grid size-14 shrink-0 place-items-center bg-primary transition-transform group-hover:scale-105">
								<Play className="size-5 fill-current" />
							</span>
						</span>
					</button>
				)}
			</div>

			{videos.length > 1 && (
				<ul className="-mx-1 scrollbar-hidden flex gap-4 overflow-x-auto px-1 pb-1">
					{videos.map((video) => (
						<li key={video.id} className="w-56 shrink-0">
							<button
								type="button"
								onClick={() => {
									setActive(video)
									setPlaying(true)
								}}
								className="group block w-full text-left"
							>
								<span
									className={cn(
										"relative block aspect-video overflow-hidden border-2 transition-colors",
										video.id === active.id
											? "border-primary"
											: "border-transparent"
									)}
								>
									<Image
										src={thumb(video.key)}
										alt=""
										fill
										unoptimized
										className="object-cover"
									/>
								</span>
								<span className="mt-2 line-clamp-2 block text-sm leading-snug group-hover:text-primary">
									{video.name}
								</span>
								<span className="mt-1 block label-caps text-muted-foreground">
									{video.type}
								</span>
							</button>
						</li>
					))}
				</ul>
			)}
		</div>
	)
}
