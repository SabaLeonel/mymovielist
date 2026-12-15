import type { Metadata } from "next"
import { Search } from "lucide-react"

import { getFriends, searchMembers } from "@/server/social/queries"
import { requireUserId } from "@/server/library/session"
import { Section } from "@/components/library/section"
import { PageHeader } from "@/components/page-header"
import { MemberTile } from "@/components/social/member"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = { title: "Friends" }

function Empty({ children }: { children: React.ReactNode }) {
	return (
		<p className="bg-muted/50 p-4 text-sm text-muted-foreground">{children}</p>
	)
}

export default async function FriendsPage({
	searchParams,
}: PageProps<"/friends">) {
	const userId = await requireUserId("/friends")
	const { q: raw } = await searchParams
	const q = typeof raw === "string" ? raw.slice(0, 100) : ""

	const [{ following, followers }, results] = await Promise.all([
		getFriends(userId),
		searchMembers(userId, q),
	])
	const followingIds = new Set(following.map((f) => f.id))

	return (
		<>
			<PageHeader
				eyebrow={
					<>
						You / Friends
						<br />
						<span className="tabular-nums">
							{following.length} following · {followers.length}{" "}
							{followers.length === 1 ? "follower" : "followers"}
						</span>
					</>
				}
				title="Friends"
				className="border-b-0"
				description="Follow friends to see how well your tastes match, the films they loved that you haven't seen, and where you'd argue."
			/>

			<div className="container space-y-16 pt-12">
				<Section
					index={1}
					title="Find people"
					aside="Search by name, or by their exact email address."
				>
					<form action="/friends" className="flex max-w-xl items-end gap-3">
						<label className="relative flex flex-1 items-center">
							<span className="sr-only">Name or email</span>
							<Search className="absolute left-0 size-4 text-muted-foreground" />
							<input
								type="search"
								name="q"
								defaultValue={q}
								placeholder="Name or email"
								autoComplete="off"
								className="h-10 w-full border-b border-border bg-transparent pl-6 text-sm outline-none focus:border-foreground"
							/>
						</label>
						<Button type="submit" variant="outline">
							Search
						</Button>
					</form>

					{q.trim().length >= 2 && (
						<div className="mt-6">
							{results.length ? (
								<ul className="grid gap-2 md:grid-cols-2">
									{results.map((m) => (
										<MemberTile
											key={m.id}
											member={m}
											followed={followingIds.has(m.id)}
										/>
									))}
								</ul>
							) : (
								<Empty>No one found for “{q}”.</Empty>
							)}
						</div>
					)}
				</Section>

				<Section
					index={2}
					title="Following"
					aside="Sorted by how well your tastes match."
				>
					{following.length ? (
						<ul className="grid gap-2 md:grid-cols-2">
							{following.map((m) => (
								<MemberTile
									key={m.id}
									member={m}
									compatibility={m.compatibility}
									followed
								/>
							))}
						</ul>
					) : (
						<Empty>
							You don&apos;t follow anyone yet. Find a friend above.
						</Empty>
					)}
				</Section>

				<Section index={3} title="Followers">
					{followers.length ? (
						<ul className="grid gap-2 md:grid-cols-2">
							{followers.map((m) => (
								<MemberTile
									key={m.id}
									member={m}
									compatibility={m.compatibility}
									followed={m.followed}
								/>
							))}
						</ul>
					) : (
						<Empty>No followers yet.</Empty>
					)}
				</Section>
			</div>
		</>
	)
}
