import type { Metadata } from "next"

import { tmdb } from "@/tmdb/api"
import { HomeHero } from "@/components/home/home-hero"
import { TrendCarousel } from "@/components/trend-carousel"
import { getForYou } from "@/server/library/for-you"
import { currentUserId } from "@/server/library/session"

export const metadata: Metadata = {
	title: "Home",
}

export default async function Home() {
	const userId = await currentUserId()
	const [forYou, trending, nowPlaying, upcoming, topRated, people, discover] =
		await Promise.all([
			userId ? getForYou(userId) : null,
			tmdb.trending.movie({ time: "day", page: "1" }),
			tmdb.movie.lists({ region: "US", list: "now_playing", page: "1" }),
			tmdb.movie.lists({ region: "US", list: "upcoming", page: "1" }),
			tmdb.movie.lists({ region: "US", list: "top_rated", page: "1" }),
			tmdb.trending.people({ time: "week", page: "1" }),
			tmdb.discover.movies({
				watch_region: "US",
				page: "1",
				sort_by: "vote_count.desc",
			}),
		])

	const [hero, ...rest] = trending.results ?? []
	let n = 1
	const next = () => ++n

	return (
		<>
			<HomeHero movie={hero} />
			{forYou && forYou.items.length > 0 && (
				<TrendCarousel
					index={next()}
					type="movie"
					title="For you"
					description={`Because you loved ${forYou.because.join(", ")}`}
					items={forYou.items}
				/>
			)}
			<TrendCarousel
				index={next()}
				type="movie"
				title="Trending"
				link="/trending/movie"
				items={rest}
			/>
			<TrendCarousel
				index={next()}
				type="movie"
				title="In theaters"
				link="/movie/now-playing"
				items={nowPlaying.results}
			/>
			<TrendCarousel
				index={next()}
				type="movie"
				title="Coming soon"
				link="/movie/upcoming"
				items={upcoming.results}
			/>
			<TrendCarousel
				index={next()}
				type="person"
				title="People this week"
				link="/trending/people"
				items={people.results}
			/>
			<TrendCarousel
				index={next()}
				type="movie"
				title="Top rated"
				link="/movie/top-rated"
				items={topRated.results}
			/>
			<TrendCarousel
				index={next()}
				type="movie"
				title="Most voted"
				link="/movie/discover?sort_by=vote_count.desc"
				items={discover.results}
			/>
		</>
	)
}
