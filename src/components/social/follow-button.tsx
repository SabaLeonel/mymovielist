"use client"

import { useOptimistic, useTransition } from "react"
import { Check, UserMinus, UserPlus } from "lucide-react"
import { toast } from "sonner"

import { follow, unfollow } from "@/server/actions/social"
import { Button } from "@/components/ui/button"

export function FollowButton({
	memberId,
	name,
	following,
	size = "default",
}: {
	memberId: string
	name: string
	following: boolean
	size?: "default" | "sm"
}) {
	const [pending, start] = useTransition()
	const [optimistic, setOptimistic] = useOptimistic(following)

	const toggle = () =>
		start(async () => {
			const next = !optimistic
			setOptimistic(next)
			const res = await (next ? follow : unfollow)(memberId)
			if (!res.ok) toast.error(res.error)
			else if (next) toast.success(`You now follow ${name}.`)
		})

	return (
		<Button
			size={size}
			variant={optimistic ? "outline" : "default"}
			onClick={toggle}
			disabled={pending}
			aria-pressed={optimistic}
			className="group/follow"
		>
			{optimistic ? (
				<>
					<Check className="group-hover/follow:hidden" />
					<UserMinus className="hidden group-hover/follow:block" />
					<span className="group-hover/follow:hidden">Following</span>
					<span className="hidden group-hover/follow:inline">Unfollow</span>
				</>
			) : (
				<>
					<UserPlus />
					Follow
				</>
			)}
		</Button>
	)
}
