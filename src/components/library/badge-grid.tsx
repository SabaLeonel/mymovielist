import {
	Check,
	Clapperboard,
	Compass,
	Flame,
	Hourglass,
	Lock,
	PenLine,
	Popcorn,
	Ticket,
	Trophy,
	type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import type { Badge } from "@/server/library/recap"

const ICONS: Record<string, LucideIcon> = {
	century: Trophy,
	marathon: Popcorn,
	streak: Flame,
	"time-traveller": Hourglass,
	critic: PenLine,
	auteur: Clapperboard,
	explorer: Compass,
	"in-theatres": Ticket,
}

function BadgeCard({ badge }: { badge: Badge }) {
	const Icon = ICONS[badge.id] ?? Trophy
	const remaining = badge.goal - badge.value

	return (
		<li
			className={cn(
				"flex flex-col gap-4 border p-5 transition-colors",
				badge.earned
					? "border-border bg-background hover:border-foreground"
					: "border-dashed border-border"
			)}
		>
			<div className="flex items-start justify-between gap-3">
				<span
					className={cn(
						"relative grid size-11 shrink-0 place-items-center",
						badge.earned
							? "bg-primary text-primary-foreground"
							: "bg-muted text-muted-foreground"
					)}
				>
					<Icon className="size-5" strokeWidth={1.75} aria-hidden />
					{!badge.earned && (
						<span className="absolute -right-1.5 -bottom-1.5 grid size-5 place-items-center border border-border bg-background">
							<Lock className="size-3" aria-hidden />
						</span>
					)}
				</span>
				{badge.earned && (
					<span className="inline-flex items-center gap-1 label-caps text-primary">
						<Check className="size-3.5" strokeWidth={2.5} aria-hidden />
						Unlocked
					</span>
				)}
			</div>

			<div>
				<h3
					className={cn(
						"text-base font-semibold tracking-tight",
						!badge.earned && "text-foreground/70"
					)}
				>
					{badge.name}
				</h3>
				<p className="mt-1 text-sm leading-snug text-pretty text-muted-foreground">
					{badge.description}
				</p>
			</div>

			{!badge.earned && (
				<div className="mt-auto space-y-2">
					<div
						role="progressbar"
						aria-label={`${badge.name} progress`}
						aria-valuemin={0}
						aria-valuemax={badge.goal}
						aria-valuenow={badge.value}
						className="h-1.5 bg-muted"
					>
						<div
							className="h-full bg-foreground"
							style={{ width: `${badge.progress * 100}%` }}
						/>
					</div>
					<div className="flex items-baseline justify-between gap-3 text-sm">
						<span className="tabular-nums">
							<span className="font-medium">{badge.value}</span>
							<span className="text-muted-foreground"> of {badge.goal}</span>
						</span>
						<span className="text-muted-foreground tabular-nums">
							{remaining} to go
						</span>
					</div>
					{badge.note && (
						<p className="truncate text-xs text-muted-foreground">
							Closest: {badge.note}
						</p>
					)}
				</div>
			)}
		</li>
	)
}

/** Year-in-review achievements: unlocked first, then what's within reach. */
export function BadgeGrid({ badges }: { badges: Badge[] }) {
	const sorted = [...badges].sort(
		(a, b) =>
			Number(b.earned) - Number(a.earned) ||
			(a.earned ? 0 : b.progress - a.progress)
	)
	return (
		<ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
			{sorted.map((b) => (
				<BadgeCard key={b.id} badge={b} />
			))}
		</ul>
	)
}
