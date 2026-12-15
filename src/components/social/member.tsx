import Image from "next/image"
import Link from "next/link"

import { cn } from "@/lib/utils"
import type { Compatibility, Member } from "@/server/social/queries"
import { FollowButton } from "@/components/social/follow-button"

const sizes = {
	sm: "size-10 text-sm",
	lg: "size-20 text-3xl md:size-24",
}

/** Square avatar, matching the account menu: photo, or initial on ink. */
export function MemberAvatar({
	member,
	size = "sm",
}: {
	member: Pick<Member, "name" | "image">
	size?: keyof typeof sizes
}) {
	return (
		<span
			className={cn(
				"relative grid shrink-0 place-items-center overflow-hidden bg-foreground font-semibold text-background",
				sizes[size]
			)}
		>
			{member.image ? (
				<Image
					src={member.image}
					alt=""
					fill
					sizes="96px"
					unoptimized
					className="object-cover"
				/>
			) : (
				(member.name ?? "?").charAt(0).toUpperCase()
			)}
		</span>
	)
}

export const displayName = (m: Pick<Member, "name">) => m.name ?? "Member"

/** "82% · Kindred spirits", or why there's no score yet. */
export function MatchLine({ compatibility }: { compatibility: Compatibility }) {
	if (compatibility.score === null)
		return (
			<span className="text-muted-foreground">
				{compatibility.shared === 0
					? "No films rated in common yet"
					: `${compatibility.shared} rated in common — too few to match`}
			</span>
		)
	return (
		<span>
			<span className="font-medium text-primary tabular-nums">
				{compatibility.score}%
			</span>
			<span className="text-muted-foreground"> · {compatibility.label}</span>
		</span>
	)
}

/** A person in a list: avatar and name link to their profile, follow on the right. */
export function MemberTile({
	member,
	compatibility,
	followed,
}: {
	member: Member
	compatibility?: Compatibility
	followed: boolean
}) {
	const name = displayName(member)
	return (
		<li className="flex items-center gap-3 bg-muted/50 p-3">
			<Link
				href={`/u/${member.id}`}
				className="group flex min-w-0 flex-1 items-center gap-3"
			>
				<MemberAvatar member={member} />
				<span className="min-w-0">
					<span className="block truncate font-medium group-hover:text-primary">
						{name}
					</span>
					{compatibility && (
						<span className="block truncate text-sm">
							<MatchLine compatibility={compatibility} />
						</span>
					)}
				</span>
			</Link>
			<FollowButton
				memberId={member.id}
				name={name}
				following={followed}
				size="sm"
			/>
		</li>
	)
}
