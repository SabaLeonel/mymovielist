import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { getList } from "@/server/library/queries"
import { currentUserId } from "@/server/library/session"
import { ListEditor } from "@/components/library/list-editor"
import { PageHeader } from "@/components/page-header"

async function load(id: string) {
	const [list, userId] = await Promise.all([getList(id), currentUserId()])
	if (!list || (!list.isPublic && list.userId !== userId)) return null
	return { list, isOwner: list.userId === userId }
}

export async function generateMetadata({
	params,
}: PageProps<"/lists/[id]">): Promise<Metadata> {
	const data = await load((await params).id)
	return data
		? {
				title: data.list.title,
				description: data.list.description ?? undefined,
			}
		: { title: "List not found" }
}

export default async function ListPage({ params }: PageProps<"/lists/[id]">) {
	const data = await load((await params).id)
	if (!data) notFound()
	const { list, isOwner } = data

	return (
		<>
			<PageHeader
				eyebrow={
					<>
						{isOwner
							? "You / Lists"
							: `List by ${list.user.name ?? "a member"}`}
						<br />
						<span className="tabular-nums">
							{list.items.length} films{list.ranked ? " · ranked" : ""}
							{list.isPublic ? "" : " · private"}
						</span>
					</>
				}
				title={list.title}
				description={list.description ?? undefined}
			/>
			<ListEditor
				list={{
					id: list.id,
					title: list.title,
					description: list.description,
					ranked: list.ranked,
					isPublic: list.isPublic,
				}}
				films={list.items.map((i) => ({
					id: i.film.id,
					title: i.film.title,
					posterPath: i.film.posterPath,
					year: i.film.releaseDate?.getUTCFullYear() ?? null,
				}))}
				editable={isOwner}
			/>
		</>
	)
}
