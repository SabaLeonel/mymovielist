import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

import { tmdbImage } from "@/tmdb/utils"
import { getLists } from "@/server/library/queries"
import { requireUserId } from "@/server/library/session"
import { NewListButton } from "@/components/library/new-list-button"
import { PageHeader } from "@/components/page-header"

export const metadata: Metadata = { title: "Lists" }

export default async function ListsPage() {
	const userId = await requireUserId("/lists")
	const lists = await getLists(userId)

	return (
		<>
			<PageHeader
				eyebrow={
					<>
						You / Lists
						<br />
						<span className="tabular-nums">{lists.length} lists</span>
					</>
				}
				title="Lists"
				description="Ranked or unranked, public or private. Drag to reorder — the order sticks."
				actions={<NewListButton />}
			/>
			<div className="container pt-10">
				{lists.length === 0 ? (
					<p className="py-12 text-muted-foreground">
						No lists yet. Create one, or add a film to a list from its page.
					</p>
				) : (
					<ul className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
						{lists.map((list) => (
							<li key={list.id}>
								<Link href={`/lists/${list.id}`} className="group block">
									<div className="relative flex aspect-[16/9] overflow-hidden bg-muted">
										{list.items.map((item, i) => (
											<span
												key={item.filmId}
												className="relative h-full flex-1 transition-transform duration-500 group-hover:-translate-y-1"
												style={{ transitionDelay: `${i * 40}ms` }}
											>
												{item.film.posterPath && (
													<Image
														src={tmdbImage.poster(item.film.posterPath, "w342")}
														alt=""
														fill
														unoptimized
														className="object-cover"
													/>
												)}
											</span>
										))}
									</div>
									<div className="mt-3 flex items-baseline justify-between gap-3 border-t border-rule pt-2.5">
										<h2 className="text-lg font-medium tracking-tight group-hover:text-primary">
											{list.title}
										</h2>
										<span className="shrink-0 label-caps text-muted-foreground tabular-nums">
											{list._count.items} films
											{list.isPublic ? "" : " · private"}
										</span>
									</div>
									{list.description && (
										<p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
											{list.description}
										</p>
									)}
								</Link>
							</li>
						))}
					</ul>
				)}
			</div>
		</>
	)
}
