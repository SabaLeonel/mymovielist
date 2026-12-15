import type { Metadata } from "next"
import { cookies } from "next/headers"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowUpRight } from "lucide-react"

import { tmdb } from "@/tmdb/api"
import type { ListResponse } from "@/tmdb/api/types"
import type {
	Credits,
	ExternalIds,
	GetImagesResponse,
	GetKeywordsResponse,
	GetReleaseDatesResponse,
	GetVideosResponse,
	GetWatchProvidersResponse,
	Movie,
	MovieWithMediaType,
	Review,
} from "@/tmdb/models"
import { format } from "@/tmdb/utils"
import { formatValue, joiner, pad } from "@/lib/utils"
import { DetailSection } from "@/components/detail-section"
import { MediaBackdrop } from "@/components/media/media-backdrop"
import { MediaPoster } from "@/components/media/media-poster"
import { MediaTile } from "@/components/media/media-tile"
import { MovieReviews } from "@/components/movie/movie-reviews"
import { MovieStills } from "@/components/movie/movie-stills"
import { MovieVideos } from "@/components/movie/movie-videos"
import { WatchProviders } from "@/components/movie/watch-providers"
import { TrendCarousel } from "@/components/trend-carousel"
import { FilmActions } from "@/components/library/film-actions"
import { getFilmLogs, getUserPrefs } from "@/server/library/queries"
import { currentUserId } from "@/server/library/session"

type Appended = {
	credits: Credits
	videos: GetVideosResponse
	reviews: ListResponse<Review>
	recommendations: ListResponse<MovieWithMediaType>
	similar: ListResponse<Movie>
	keywords: GetKeywordsResponse
	images: GetImagesResponse
	release_dates: GetReleaseDatesResponse
	external_ids: ExternalIds
	"watch/providers": GetWatchProvidersResponse
}

const APPEND =
	"credits,videos,reviews,recommendations,similar,keywords,images,release_dates,external_ids,watch/providers"

const getMovie = async (id: string) => {
	try {
		return await tmdb.movie.detail<Appended>({
			id,
			append: APPEND,
			imageLanguages: "en,null",
		})
	} catch {
		return null
	}
}

const KEY_JOBS = [
	"Screenplay",
	"Writer",
	"Novel",
	"Story",
	"Original Music Composer",
	"Director of Photography",
	"Editor",
	"Producer",
]

export async function generateMetadata({
	params,
}: PageProps<"/movie/[id]">): Promise<Metadata> {
	const { id } = await params
	const movie = await getMovie(id)
	return movie
		? { title: movie.title, description: movie.overview }
		: { title: "Not found" }
}

export default async function MovieDetailPage({
	params,
}: PageProps<"/movie/[id]">) {
	const { id } = await params
	const movie = await getMovie(id)
	if (!movie) notFound()

	const userId = await currentUserId()
	const [prefs, myLogs] = userId
		? await Promise.all([getUserPrefs(userId), getFilmLogs(userId, movie.id)])
		: [null, []]
	const region = prefs?.region ?? (await cookies()).get("region")?.value ?? "US"
	const year = movie.release_date
		? new Date(movie.release_date).getFullYear()
		: null
	const directors =
		movie.credits?.crew.filter((c) => c.job === "Director") ?? []
	const cast = movie.credits?.cast.slice(0, 12) ?? []

	// One row per job, people merged ("Screenplay — A, B").
	const crew = KEY_JOBS.map((job) => ({
		job,
		people: (movie.credits?.crew ?? [])
			.filter((c) => c.job === job)
			.slice(0, 3),
	})).filter((row) => row.people.length)

	const certification =
		movie.release_dates?.results
			.find((r) => r.iso_3166_1 === region)
			?.release_dates.find((d) => d.certification)?.certification ||
		movie.release_dates?.results
			.find((r) => r.iso_3166_1 === "US")
			?.release_dates.find((d) => d.certification)?.certification

	const videos = (movie.videos?.results ?? [])
		.filter((v) => v.site === "YouTube")
		.sort((a, b) => Number(b.type === "Trailer") - Number(a.type === "Trailer"))
		.slice(0, 10)
	const reviews = movie.reviews?.results.slice(0, 5) ?? []
	const keywords = movie.keywords?.keywords ?? []
	const stills = movie.images?.backdrops.slice(0, 6) ?? []
	const recommendations = movie.recommendations?.results ?? []
	const similar = (movie.similar?.results ?? []) as MovieWithMediaType[]
	const providers = movie["watch/providers"]?.results?.[region]
	const imdb = movie.external_ids?.imdb_id

	let n = 0
	const next = () => ++n

	const facts = [
		{ label: "Released", value: formatValue(movie.release_date, format.date) },
		{ label: "Runtime", value: formatValue(movie.runtime, format.runtime) },
		{ label: "Status", value: formatValue(movie.status) },
		{ label: "Original title", value: formatValue(movie.original_title) },
		{ label: "Budget", value: formatValue(movie.budget, format.currency) },
		{ label: "Revenue", value: formatValue(movie.revenue, format.currency) },
		{
			label: "Language",
			value: joiner(movie.spoken_languages, "english_name"),
		},
		{
			label: "Production",
			value: movie.production_companies.length
				? movie.production_companies.map(({ id, name }, i) => (
						<span key={id}>
							{i > 0 && ", "}
							<Link
								href={`/movie/discover?with_companies=${id}`}
								className="underline decoration-border underline-offset-4 hover:text-primary"
							>
								{name}
							</Link>
						</span>
					))
				: "—",
		},
	]

	return (
		<article>
			{/* Masthead */}
			<div className="container pt-8">
				<div className="flex items-center justify-between border-b border-rule pb-3 label-caps text-muted-foreground">
					<span>
						<Link href="/movie/popular" className="hover:text-foreground">
							Movies
						</Link>{" "}
						/ <span className="text-foreground">{movie.title}</span>
					</span>
					{year && <span className="tabular-nums">{year}</span>}
				</div>
			</div>

			<div className="container pt-6">
				<div className="relative aspect-[16/9] md:aspect-[21/9]">
					<MediaBackdrop
						image={movie.backdrop_path}
						alt={movie.title}
						priority
						size="original"
					/>
				</div>
			</div>

			{/* Title block */}
			<section className="container grid grid-cols-12 gap-x-5 gap-y-8 pt-10 pb-14 md:pt-14">
				<div className="col-span-5 sm:col-span-4 md:col-span-3">
					<MediaPoster
						image={movie.poster_path}
						alt={movie.title}
						size="w780"
						priority
						sizes="25vw"
					/>
				</div>

				<div className="col-span-12 md:col-span-9">
					<div className="flex flex-wrap items-center gap-3">
						{certification && (
							<span className="border border-foreground px-1.5 py-0.5 label-caps">
								{certification}
							</span>
						)}
						{movie.genres.length > 0 && (
							<p className="label-caps text-primary">
								{movie.genres.map((g) => g.name).join(" / ")}
							</p>
						)}
					</div>
					<h1 className="mt-4 animate-rise text-[clamp(2.75rem,7vw,7rem)] leading-[0.9] font-semibold tracking-[-0.05em] text-balance">
						{movie.title}
					</h1>
					{movie.tagline && (
						<p className="mt-6 max-w-2xl text-xl leading-snug tracking-tight text-muted-foreground md:text-2xl">
							{movie.tagline}
						</p>
					)}

					<div className="mt-10 grid grid-cols-12 gap-x-5 gap-y-8">
						<div
							className="col-span-12 space-y-4 text-base leading-relaxed text-pretty text-foreground/85 lg:col-span-7"
							dangerouslySetInnerHTML={{
								__html: format.content(
									movie.overview || "No overview available."
								),
							}}
						/>
						<div className="col-span-12 space-y-8 lg:col-span-5">
							<FilmActions
								film={{ id: movie.id, title: movie.title, year }}
								logs={myLogs.map((l) => ({
									id: l.id,
									watchedOn: l.watchedOn.toISOString().slice(0, 10),
									rating: l.rating,
									liked: l.liked,
									rewatch: l.rewatch,
									review: l.review ?? "",
									spoilers: l.spoilers,
								}))}
							/>
							<dl className="grid grid-cols-2 content-start gap-y-6 border-t border-rule pt-4">
								<div>
									<dt className="label-caps text-muted-foreground">Rating</dt>
									<dd className="mt-1 text-5xl font-semibold tracking-tight tabular-nums">
										{movie.vote_average ? movie.vote_average.toFixed(1) : "—"}
										<span className="text-base font-normal text-muted-foreground">
											{" "}
											/10
										</span>
									</dd>
								</div>
								<div>
									<dt className="label-caps text-muted-foreground">Votes</dt>
									<dd className="mt-1 text-5xl font-semibold tracking-tight tabular-nums">
										{movie.vote_count
											? Intl.NumberFormat("en-US", {
													notation: "compact",
												}).format(movie.vote_count)
											: "—"}
									</dd>
								</div>
								{directors.length > 0 && (
									<div className="col-span-2">
										<dt className="label-caps text-muted-foreground">
											Directed by
										</dt>
										<dd className="mt-1 text-lg font-medium">
											{directors.map((d, i) => (
												<span key={d.credit_id}>
													{i > 0 && ", "}
													<Link
														href={`/person/${d.id}`}
														className="hover:text-primary"
													>
														{d.name}
													</Link>
												</span>
											))}
										</dd>
									</div>
								)}
								<div className="col-span-2 flex flex-wrap gap-x-5 gap-y-2">
									{imdb && (
										<a
											href={`https://www.imdb.com/title/${imdb}`}
											target="_blank"
											rel="noreferrer"
											className="inline-flex items-center gap-1 label-caps hover:text-primary"
										>
											IMDb <ArrowUpRight className="size-3" />
										</a>
									)}
									{movie.homepage && (
										<a
											href={movie.homepage}
											target="_blank"
											rel="noreferrer"
											className="inline-flex items-center gap-1 label-caps hover:text-primary"
										>
											Official site <ArrowUpRight className="size-3" />
										</a>
									)}
									<a
										href={`https://www.themoviedb.org/movie/${movie.id}`}
										target="_blank"
										rel="noreferrer"
										className="inline-flex items-center gap-1 label-caps hover:text-primary"
									>
										TMDB <ArrowUpRight className="size-3" />
									</a>
								</div>
							</dl>
						</div>
					</div>
				</div>
			</section>

			{videos.length > 0 && (
				<DetailSection
					index={next()}
					label="Videos"
					aside={`${videos.length} on YouTube`}
				>
					<MovieVideos videos={videos} />
				</DetailSection>
			)}

			<DetailSection index={next()} label="Where to watch">
				<WatchProviders data={providers} region={region} />
			</DetailSection>

			<DetailSection index={next()} label="Details">
				<dl className="grid grid-cols-2 lg:grid-cols-4">
					{facts.map((fact) => (
						<div key={fact.label} className="border-b border-border py-4 pr-4">
							<dt className="label-caps text-muted-foreground">{fact.label}</dt>
							<dd className="mt-1.5 line-clamp-3 text-[0.9375rem]">
								{fact.value}
							</dd>
						</div>
					))}
					{crew.map((row) => (
						<div key={row.job} className="border-b border-border py-4 pr-4">
							<dt className="label-caps text-muted-foreground">{row.job}</dt>
							<dd className="mt-1.5 line-clamp-3 text-[0.9375rem]">
								{row.people.map((p, i) => (
									<span key={p.credit_id}>
										{i > 0 && ", "}
										<Link
											href={`/person/${p.id}`}
											className="hover:text-primary"
										>
											{p.name}
										</Link>
									</span>
								))}
							</dd>
						</div>
					))}
				</dl>

				{keywords.length > 0 && (
					<div className="mt-8">
						<p className="mb-3 label-caps text-muted-foreground">Keywords</p>
						<ul className="flex flex-wrap gap-1.5">
							{keywords.slice(0, 24).map((k) => (
								<li key={k.id}>
									<Link
										href={`/movie/discover?with_keywords=${k.id}`}
										className="block border border-border px-2.5 py-1 text-sm transition-colors hover:border-foreground"
									>
										{k.name}
									</Link>
								</li>
							))}
						</ul>
					</div>
				)}
			</DetailSection>

			{cast.length > 0 && (
				<DetailSection
					index={next()}
					label="Cast"
					aside={`${movie.credits.cast.length} credited`}
				>
					<div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
						{cast.map((person, i) => (
							<MediaTile
								key={person.credit_id}
								href={`/person/${person.id}`}
								image={person.profile_path}
								title={person.name}
								meta={
									<>
										<span className="text-primary">{pad(i + 1)}</span>{" "}
										{person.character || "—"}
									</>
								}
							/>
						))}
					</div>
				</DetailSection>
			)}

			{stills.length > 0 && (
				<DetailSection index={next()} label="Stills">
					<MovieStills images={stills} title={movie.title} />
				</DetailSection>
			)}

			<DetailSection
				index={next()}
				label="Reviews"
				aside={
					movie.reviews?.total_results
						? `${movie.reviews.total_results} on TMDB`
						: undefined
				}
			>
				{reviews.length ? (
					<MovieReviews reviews={reviews} />
				) : (
					<p className="text-muted-foreground">No reviews yet.</p>
				)}
			</DetailSection>

			{recommendations.length > 0 && (
				<TrendCarousel
					index={next()}
					type="movie"
					title="If you liked this"
					items={recommendations}
				/>
			)}
			{similar.length > 0 && (
				<TrendCarousel
					index={next()}
					type="movie"
					title="Similar films"
					items={similar}
				/>
			)}
		</article>
	)
}
