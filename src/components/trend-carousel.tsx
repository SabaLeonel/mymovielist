"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"

import type { MovieWithMediaType, PersonWithMediaType } from "@/tmdb/models"
import { pad } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	type CarouselApi,
} from "@/components/ui/carousel"
import { MovieCard } from "@/components/movie/movie-card"
import { PersonCard } from "@/components/person/person-card"

interface TrendCarouselProps {
	index?: number
	title: string
	link?: string
	items: MovieWithMediaType[] | PersonWithMediaType[]
	type: "movie" | "person"
	description?: string
}

export const TrendCarousel: React.FC<TrendCarouselProps> = ({
	index,
	title,
	link,
	items,
	description,
}) => {
	const [api, setApi] = useState<CarouselApi>()
	const [canPrev, setCanPrev] = useState(false)
	const [canNext, setCanNext] = useState(true)

	useEffect(() => {
		if (!api) return
		const update = () => {
			setCanPrev(api.canScrollPrev())
			setCanNext(api.canScrollNext())
		}
		update()
		api.on("select", update)
		api.on("reInit", update)
		return () => {
			api.off("select", update)
			api.off("reInit", update)
		}
	}, [api])

	return (
		<section className="container border-t border-rule py-10 md:py-14">
			<Carousel opts={{ align: "start", dragFree: true }} setApi={setApi}>
				<div className="mb-8 grid grid-cols-12 items-end gap-x-5 gap-y-3">
					<p className="col-span-12 label-caps text-primary md:col-span-3">
						{index !== undefined ? pad(index) : null}
						{description && (
							<span className="mt-1 block text-muted-foreground normal-case">
								{description}
							</span>
						)}
					</p>
					<div className="col-span-12 flex items-end justify-between gap-6 md:col-span-9">
						<h2 className="text-3xl leading-none font-semibold tracking-[-0.035em] md:text-5xl">
							{link ? (
								<Link
									href={link}
									prefetch={false}
									className="transition-colors hover:text-primary"
								>
									{title}
								</Link>
							) : (
								title
							)}
						</h2>
						<div className="flex shrink-0 items-center gap-1">
							{link && (
								<Link
									href={link}
									prefetch={false}
									className="mr-4 hidden items-center gap-1.5 label-caps hover:text-primary sm:inline-flex"
								>
									View all <ArrowRight className="size-3" />
								</Link>
							)}
							<Button
								variant="outline"
								size="icon-sm"
								aria-label="Previous"
								disabled={!canPrev}
								onClick={() => api?.scrollPrev()}
							>
								<ArrowLeft />
							</Button>
							<Button
								variant="outline"
								size="icon-sm"
								aria-label="Next"
								disabled={!canNext}
								onClick={() => api?.scrollNext()}
							>
								<ArrowRight />
							</Button>
						</div>
					</div>
				</div>

				<CarouselContent className="-ml-5">
					{items.map((item) => (
						<CarouselItem
							key={item.id}
							className="basis-1/2 pl-5 sm:basis-1/3 lg:basis-1/4 xl:basis-1/5 2xl:basis-1/6"
						>
							{item.media_type === "person" ? (
								<PersonCard {...item} />
							) : (
								<MovieCard {...item} />
							)}
						</CarouselItem>
					))}
				</CarouselContent>
			</Carousel>
		</section>
	)
}
