import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { tmdb } from "@/tmdb/api"
import type { WithCombinedCredits } from "@/tmdb/api/person/types"
import type {
	ExternalIds,
	PersonDetails,
	RawCombinedCredit,
} from "@/tmdb/models"
import { format } from "@/tmdb/utils"
import { formatValue, getUniqueItems } from "@/lib/utils"
import { MediaPoster } from "@/components/media/media-poster"
import { MediaTile } from "@/components/media/media-tile"
import { DetailSection } from "@/components/detail-section"
import { ArrowUpRight } from "lucide-react"

const getPerson = async (id: string) => {
	try {
		return await tmdb.person.detail<
			WithCombinedCredits & { external_ids: ExternalIds }
		>({
			id,
			append: "combined_credits,external_ids",
		})
	} catch {
		return null
	}
}

export async function generateMetadata({
	params,
}: PageProps<"/person/[id]">): Promise<Metadata> {
	const { id } = await params
	const person = await getPerson(id)
	return person
		? { title: person.name, description: person.biography?.slice(0, 160) }
		: { title: "Not found" }
}

const score = (c: RawCombinedCredit) =>
	c.vote_average * Math.log10(1 + c.vote_count)

export default async function PersonDetailPage({
	params,
}: PageProps<"/person/[id]">) {
	const { id } = await params
	const person = (await getPerson(id)) as
		(PersonDetails & WithCombinedCredits & { external_ids: ExternalIds }) | null
	if (!person) notFound()

	const credits = person.combined_credits
	const source =
		person.known_for_department === "Acting" ? credits.cast : credits.crew
	const knownFor = (
		getUniqueItems(
			source.filter((c) => c.media_type === "movie" && c.vote_count > 20)
		) as RawCombinedCredit[]
	)
		.sort((a, b) => score(b) - score(a))
		.slice(0, 12)

	// Movie filmography: one row per film, roles merged, newest first.
	const filmography = Array.from(
		[...credits.cast, ...credits.crew]
			.filter((c) => c.media_type === "movie")
			.reduce((map, c) => {
				const role = c.character || c.job
				const row = map.get(c.id) ?? { credit: c, roles: new Set<string>() }
				if (role) row.roles.add(role)
				map.set(c.id, row)
				return map
			}, new Map<number, { credit: RawCombinedCredit; roles: Set<string> }>())
			.values()
	).sort((a, b) =>
		(b.credit.release_date || "9999").localeCompare(
			a.credit.release_date || "9999"
		)
	)

	const ext = person.external_ids ?? {}
	const links = [
		ext.imdb_id && {
			label: "IMDb",
			href: `https://www.imdb.com/name/${ext.imdb_id}`,
		},
		ext.instagram_id && {
			label: "Instagram",
			href: `https://instagram.com/${ext.instagram_id}`,
		},
		ext.twitter_id && { label: "X", href: `https://x.com/${ext.twitter_id}` },
		person.homepage && { label: "Website", href: person.homepage },
		{ label: "TMDB", href: `https://www.themoviedb.org/person/${person.id}` },
	].filter(Boolean) as { label: string; href: string }[]

	const facts = [
		{ label: "Known for", value: formatValue(person.known_for_department) },
		{ label: "Born", value: formatValue(person.birthday, format.date) },
		...(person.deathday
			? [{ label: "Died", value: format.date(person.deathday) }]
			: []),
		{ label: "Birthplace", value: formatValue(person.place_of_birth) },
		{
			label: "Credits",
			value: String(credits.cast.length + credits.crew.length),
		},
	]

	return (
		<article>
			<div className="container pt-8">
				<div className="border-b border-rule pb-3 label-caps text-muted-foreground">
					<Link href="/person/popular" className="hover:text-foreground">
						People
					</Link>{" "}
					/ <span className="text-foreground">{person.name}</span>
				</div>
			</div>

			<section className="container grid grid-cols-12 gap-x-5 gap-y-8 pt-10 pb-14 md:pt-14">
				<div className="col-span-6 sm:col-span-4 md:col-span-3">
					<MediaPoster
						image={person.profile_path ? person.profile_path : undefined}
						alt={person.name}
						size="w780"
						priority
						sizes="25vw"
					/>
				</div>
				<div className="col-span-12 md:col-span-9">
					<p className="label-caps text-primary">
						{person.known_for_department}
					</p>
					<h1 className="mt-4 animate-rise text-[clamp(2.75rem,7vw,7rem)] leading-[0.9] font-semibold tracking-[-0.05em] text-balance">
						{person.name}
					</h1>

					<div className="mt-10 grid grid-cols-12 gap-x-5 gap-y-8">
						<div
							className="col-span-12 line-clamp-[14] space-y-4 leading-relaxed text-pretty text-foreground/85 lg:col-span-7"
							dangerouslySetInnerHTML={{
								__html: format.content(
									person.biography || "No biography available."
								),
							}}
						/>
						<dl className="col-span-12 content-start border-t border-rule lg:col-span-5">
							{facts.map((fact) => (
								<div
									key={fact.label}
									className="grid grid-cols-2 gap-4 border-b border-border py-3"
								>
									<dt className="pt-0.5 label-caps text-muted-foreground">
										{fact.label}
									</dt>
									<dd className="text-[0.9375rem]">{fact.value}</dd>
								</div>
							))}
							<div className="flex flex-wrap gap-x-5 gap-y-2 pt-4">
								{links.map((l) => (
									<a
										key={l.label}
										href={l.href}
										target="_blank"
										rel="noreferrer"
										className="inline-flex items-center gap-1 label-caps hover:text-primary"
									>
										{l.label} <ArrowUpRight className="size-3" />
									</a>
								))}
							</div>
						</dl>
					</div>
				</div>
			</section>

			{knownFor.length > 0 && (
				<DetailSection index={1} label="Known for">
					<div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
						{knownFor.map((credit) => (
							<MediaTile
								key={credit.credit_id}
								href={`/movie/${credit.id}`}
								image={credit.poster_path}
								title={credit.title}
								rating={credit.vote_average}
								film={{ id: credit.id, title: credit.title }}
								meta={[
									credit.release_date?.slice(0, 4),
									credit.character || credit.job,
								]
									.filter(Boolean)
									.join(" · ")}
							/>
						))}
					</div>
				</DetailSection>
			)}

			{filmography.length > 0 && (
				<DetailSection
					index={knownFor.length > 0 ? 2 : 1}
					label="Filmography"
					aside={`${filmography.length} films`}
				>
					<table className="w-full text-left text-[0.9375rem]">
						<thead className="border-b border-rule label-caps text-muted-foreground">
							<tr>
								<th className="w-20 py-2 font-normal">Year</th>
								<th className="py-2 font-normal">Title</th>
								<th className="hidden py-2 font-normal sm:table-cell">Role</th>
								<th className="w-16 py-2 text-right font-normal">Rating</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-border">
							{filmography.map(({ credit, roles }) => (
								<tr key={credit.id} className="group">
									<td className="py-2.5 font-mono text-xs text-muted-foreground tabular-nums">
										{credit.release_date?.slice(0, 4) || "TBA"}
									</td>
									<td className="py-2.5 pr-4">
										<Link
											href={`/movie/${credit.id}`}
											className="font-medium group-hover:text-primary"
										>
											{credit.title}
										</Link>
										<span className="block text-sm text-muted-foreground sm:hidden">
											{[...roles].join(", ")}
										</span>
									</td>
									<td className="hidden py-2.5 pr-4 text-muted-foreground sm:table-cell">
										{[...roles].join(", ") || "—"}
									</td>
									<td className="py-2.5 text-right font-mono text-xs tabular-nums">
										{credit.vote_count > 0
											? credit.vote_average.toFixed(1)
											: "—"}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</DetailSection>
			)}
		</article>
	)
}
