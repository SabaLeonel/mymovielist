import Link from "next/link"
import { ArrowRight } from "lucide-react"

import type { Movie } from "@/tmdb/models"
import { Button } from "@/components/ui/button"
import { MediaBackdrop } from "@/components/media/media-backdrop"

interface HomeHeroProps {
	movie?: Movie
	label?: string
}

const today = () =>
	new Date().toLocaleDateString("en-GB", {
		day: "2-digit",
		month: "short",
		year: "numeric",
	})

export const HomeHero: React.FC<HomeHeroProps> = ({
	movie,
	label = "Trending today",
}) => {
	if (!movie) return null

	const year = movie.release_date
		? new Date(movie.release_date).getFullYear()
		: "—"

	return (
		<section className="container pt-8 pb-12 md:pt-12 md:pb-16">
			<div className="mb-8 flex items-center justify-between border-b border-rule pb-3 label-caps text-muted-foreground">
				<span>
					<span className="text-primary">01</span> — {label}
				</span>
				<span className="tabular-nums">{today()}</span>
			</div>

			<div className="grid grid-cols-12 gap-x-5 gap-y-8">
				<div className="col-span-12 flex animate-rise flex-col lg:col-span-5">
					<h1 className="text-[clamp(3rem,7.5vw,7.5rem)] leading-[0.88] font-semibold tracking-[-0.05em] text-balance">
						{movie.title}
					</h1>

					<p className="mt-8 line-clamp-5 max-w-md text-base leading-relaxed text-pretty text-muted-foreground">
						{movie.overview}
					</p>

					<dl className="mt-auto grid max-w-md grid-cols-3 border-t border-rule pt-4 lg:mt-12">
						<div>
							<dt className="label-caps text-muted-foreground">Year</dt>
							<dd className="mt-1 font-mono text-lg tabular-nums">{year}</dd>
						</div>
						<div>
							<dt className="label-caps text-muted-foreground">Rating</dt>
							<dd className="mt-1 font-mono text-lg tabular-nums">
								{movie.vote_average ? movie.vote_average.toFixed(1) : "—"}
							</dd>
						</div>
						<div>
							<dt className="label-caps text-muted-foreground">Votes</dt>
							<dd className="mt-1 font-mono text-lg tabular-nums">
								{movie.vote_count
									? movie.vote_count.toLocaleString("en-US")
									: "—"}
							</dd>
						</div>
					</dl>

					<div className="mt-8">
						<Button asChild size="lg">
							<Link href={`/movie/${movie.id}`}>
								View details <ArrowRight />
							</Link>
						</Button>
					</div>
				</div>

				<Link
					href={`/movie/${movie.id}`}
					className="group relative col-span-12 block aspect-[16/10] overflow-hidden lg:col-span-7 lg:aspect-auto lg:min-h-[560px]"
				>
					<MediaBackdrop
						image={movie.backdrop_path}
						alt={movie.title}
						priority
						className="transition-transform duration-1000 ease-out group-hover:scale-[1.02]"
					/>
					<span
						aria-hidden
						className="absolute top-0 left-0 h-2 w-24 bg-primary"
					/>
				</Link>
			</div>
		</section>
	)
}
