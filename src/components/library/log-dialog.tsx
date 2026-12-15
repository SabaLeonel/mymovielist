"use client"

import { useState, useTransition } from "react"
import { Heart, Loader2, RotateCcw } from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { deleteLog, saveLog } from "@/server/actions/library"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useLibrary } from "@/components/library/library-provider"
import { StarRating } from "@/components/library/star-rating"

export type LogDraft = {
	id?: string
	watchedOn: string
	rating: number | null
	liked: boolean
	rewatch: boolean
	review: string
	spoilers: boolean
}

interface LogDialogProps {
	open: boolean
	onOpenChange: (open: boolean) => void
	film: { id: number; title: string; year?: number | string | null }
	initial?: Partial<LogDraft>
}

const today = () => {
	const d = new Date()
	return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
		.toISOString()
		.slice(0, 10)
}

export function LogDialog({
	open,
	onOpenChange,
	film,
	initial,
}: LogDialogProps) {
	const library = useLibrary()
	const [pending, startTransition] = useTransition()
	const editing = !!initial?.id

	const fresh = (): LogDraft => ({
		watchedOn: today(),
		rating: library.ratingOf(film.id),
		liked: library.isLiked(film.id),
		rewatch: library.isWatched(film.id),
		review: "",
		spoilers: false,
		...initial,
	})
	const [draft, setDraft] = useState<LogDraft>(fresh)
	const [wasOpen, setWasOpen] = useState(open)
	if (open !== wasOpen) {
		setWasOpen(open)
		if (open) setDraft(fresh())
	}

	const update = (patch: Partial<LogDraft>) =>
		setDraft((d) => ({ ...d, ...patch }))

	const save = () =>
		startTransition(async () => {
			const result = await saveLog({ ...draft, filmId: film.id })
			if (!result.ok) {
				toast.error(result.error)
				return
			}
			library.applyLog(film.id, { rating: draft.rating, liked: draft.liked })
			onOpenChange(false)
			toast(editing ? "Diary entry updated" : "Logged to your diary", {
				description: `${film.title} · ${new Date(draft.watchedOn).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`,
			})
		})

	const remove = () =>
		startTransition(async () => {
			if (!initial?.id) return
			const result = await deleteLog(initial.id)
			if (!result.ok) return void toast.error(result.error)
			onOpenChange(false)
			toast("Diary entry deleted", { description: film.title })
		})

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				className="gap-0 p-0 sm:max-w-xl"
				onKeyDown={(e) => {
					if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
						e.preventDefault()
						save()
					}
				}}
			>
				<DialogHeader className="border-b border-rule px-6 py-5 text-left">
					<p className="label-caps text-primary">
						{editing ? "Edit entry" : "I watched…"}
					</p>
					<DialogTitle className="text-3xl leading-none font-semibold tracking-[-0.035em]">
						{film.title}
						{film.year && (
							<span className="ml-2 text-xl font-normal text-muted-foreground">
								{film.year}
							</span>
						)}
					</DialogTitle>
					<DialogDescription className="sr-only">
						Log a viewing with date, rating and review.
					</DialogDescription>
				</DialogHeader>

				<div className="space-y-6 px-6 py-6">
					<div className="grid grid-cols-2 gap-5 sm:grid-cols-[auto_1fr_auto]">
						<label className="space-y-2">
							<span className="block label-caps text-muted-foreground">
								Watched on
							</span>
							<Input
								type="date"
								value={draft.watchedOn}
								max={today()}
								onChange={(e) => update({ watchedOn: e.target.value })}
								className="h-10 rounded-none font-mono tabular-nums"
							/>
						</label>
						<div className="space-y-2">
							<span className="block label-caps text-muted-foreground">
								Rating
							</span>
							<div className="flex h-10 items-center">
								<StarRating
									value={draft.rating}
									onChange={(rating) => update({ rating })}
									size="lg"
								/>
							</div>
						</div>
						<div className="space-y-2">
							<span className="block label-caps text-muted-foreground">
								Like
							</span>
							<button
								type="button"
								aria-pressed={draft.liked}
								onClick={() => update({ liked: !draft.liked })}
								className={cn(
									"grid size-10 place-items-center border transition-colors",
									draft.liked
										? "border-primary bg-primary text-primary-foreground"
										: "border-input hover:border-foreground"
								)}
							>
								<Heart
									className={cn(
										"size-5 transition-transform",
										draft.liked && "scale-110 fill-current"
									)}
								/>
							</button>
						</div>
					</div>

					<label className="block space-y-2">
						<span className="block label-caps text-muted-foreground">
							Review
						</span>
						<Textarea
							value={draft.review}
							onChange={(e) => update({ review: e.target.value })}
							placeholder="Add a review… (optional)"
							rows={5}
							className="resize-y rounded-none text-[0.9375rem] leading-relaxed"
						/>
					</label>

					<div className="flex flex-wrap gap-x-6 gap-y-3">
						<label className="flex items-center gap-2 text-sm">
							<Checkbox
								checked={draft.rewatch}
								onCheckedChange={(v) => update({ rewatch: v === true })}
								className="rounded-none"
							/>
							<RotateCcw className="size-3.5 text-muted-foreground" /> I&apos;ve
							seen this before
						</label>
						<label className="flex items-center gap-2 text-sm">
							<Checkbox
								checked={draft.spoilers}
								onCheckedChange={(v) => update({ spoilers: v === true })}
								className="rounded-none"
							/>
							Contains spoilers
						</label>
					</div>
				</div>

				<DialogFooter className="flex-row items-center justify-between border-t border-rule px-6 py-4 sm:justify-between">
					{editing ? (
						<Button
							variant="link"
							className="text-muted-foreground"
							onClick={remove}
							disabled={pending}
						>
							Delete entry
						</Button>
					) : (
						<span className="hidden label-caps text-muted-foreground sm:block">
							⌘ ↵ to save
						</span>
					)}
					<div className="flex gap-2">
						<Button variant="outline" onClick={() => onOpenChange(false)}>
							Cancel
						</Button>
						<Button onClick={save} disabled={pending || !draft.watchedOn}>
							{pending && <Loader2 className="animate-spin" />} Save
						</Button>
					</div>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	)
}
