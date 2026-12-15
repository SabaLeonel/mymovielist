import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"

import { starString } from "@/lib/rating"
import { requireUserId } from "@/server/library/session"
import {
	getFriendProfile,
	getMember,
	isFollowing,
	MIN_SHARED,
} from "@/server/social/queries"
import { Section } from "@/components/library/section"
import {
	FilmTile,
	PosterRow,
	StatGrid,
	StatTile,
} from "@/components/library/tiles"
import { FollowButton } from "@/components/social/follow-button"
import { displayName, MemberAvatar } from "@/components/social/member"

export async function generateMetadata({
	params,
}: PageProps<"/u/[id]">): Promise<Metadata> {
	const { id } = await params
	const member = await getMember(id)
	return { title: member ? displayName(member) : "Member" }
}

function Empty({ children }: { children: React.ReactNode }) {
	return (
		<p className="bg-muted/50 p-4 text-sm text-muted-foreground">{children}</p>
	)
}

export default async function MemberPage({ params }: PageProps<"/u/[id]">) {
	const { id } = await params
	const viewerId = await requireUserId(`/u/${id}`)
	if (id === viewerId) redirect("/profile")

	const member = await getMember(id)
	if (!member) notFound()

	const [profile, followed] = await Promise.all([
		getFriendProfile(viewerId, id),
		isFollowing(viewerId, id),
	])
	const name = displayName(member)
	const { compatibility: match, stats } = profile

	let i = 0
	const next = () => ++i

	return (
		<>
			<header className="container pt-12 pb-10 md:pt-20 md:pb-14">
				<div className="grid grid-cols-12 gap-5">
					<div className="col-span-12 md:col-span-3">
						<MemberAvatar member={member} size="lg" />
					</div>
					<div className="col-span-12 md:col-span-9">
						<p className="label-caps text-muted-foreground">Member</p>
						<h1 className="mt-2 text-5xl leading-[0.9] font-semibold tracking-[-0.05em] md:text-7xl">
							{name}
						</h1>
						<div className="mt-8">
							<FollowButton memberId={id} name={name} following={followed} />
						</div>
						<StatGrid className="mt-10 grid-cols-3 sm:grid-cols-5">
							<StatTile label="Films" value={stats.films.toLocaleString()} />
							<StatTile label="Hours" value={stats.hours.toLocaleString()} />
							<StatTile
								label="Avg rating"
								value={stats.avgRating ? `${stats.avgRating.toFixed(2)}★` : "—"}
							/>
							<StatTile label="Followers" value={stats.followers} />
							<StatTile label="Following" value={stats.following} />
						</StatGrid>
					</div>
				</div>
			</header>

			<div className="container space-y-16 pt-12">
				<Section
					index={next()}
					title="Taste match"
					aside="How closely your ratings agree on films you've both rated."
				>
					{match.score === null ? (
						<Empty>
							{match.shared === 0
								? `You and ${name} haven't rated any of the same films yet.`
								: `You've rated ${match.shared} of the same films — rate at least ${MIN_SHARED} in common to see your match.`}
						</Empty>
					) : (
						<div className="bg-muted/50 p-6">
							<div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
								<p className="text-6xl leading-none font-semibold tracking-tight tabular-nums md:text-7xl">
									{match.score}
									<span className="text-3xl text-muted-foreground md:text-4xl">
										%
									</span>
								</p>
								<p className="text-xl font-semibold tracking-tight text-primary">
									{match.label}
								</p>
							</div>
							<div
								role="progressbar"
								aria-label="Taste match"
								aria-valuemin={0}
								aria-valuemax={100}
								aria-valuenow={match.score}
								className="mt-6 h-1.5 bg-muted"
							>
								<div
									className="h-full bg-primary"
									style={{ width: `${match.score}%` }}
								/>
							</div>
							<p className="mt-3 text-sm text-muted-foreground">
								Based on {match.shared} films you&apos;ve both rated.
							</p>
						</div>
					)}
				</Section>

				{profile.favorites.length > 0 && (
					<Section
						index={next()}
						title="Favourites"
						aside={`${name}'s four films.`}
					>
						<PosterRow films={profile.favorites} />
					</Section>
				)}

				<Section
					index={next()}
					title="You haven't seen these"
					aside={`Films ${name} rated 4★ or more that aren't in your diary.`}
				>
					{profile.recommendations.length ? (
						<PosterRow
							films={profile.recommendations}
							caption={(f) => (
								<p className="text-sm text-primary">
									{starString(
										profile.recommendations.find((r) => r.id === f.id)?.rating
									)}
								</p>
							)}
						/>
					) : (
						<Empty>You&apos;ve already seen everything {name} loves.</Empty>
					)}
				</Section>

				{profile.disagreements.length > 0 && (
					<Section
						index={next()}
						title="Where you disagree"
						aside="Films you rated at least 1½★ apart."
					>
						<ul className="grid gap-2 md:grid-cols-2">
							{profile.disagreements.map((f) => (
								<li key={f.id}>
									<FilmTile
										film={f}
										note={
											<>
												You {starString(f.mine)} · {name} {starString(f.theirs)}
											</>
										}
									/>
								</li>
							))}
						</ul>
					</Section>
				)}

				{profile.agreements.length > 0 && (
					<Section
						index={next()}
						title="Where you agree"
						aside="Films you both rated the same, 4★ or more."
					>
						<ul className="grid gap-2 md:grid-cols-2">
							{profile.agreements.map((f) => (
								<li key={f.id}>
									<FilmTile film={f} note={<>Both {starString(f.mine)}</>} />
								</li>
							))}
						</ul>
					</Section>
				)}
			</div>
		</>
	)
}
