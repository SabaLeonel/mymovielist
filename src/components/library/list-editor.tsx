"use client"

import { useState, useTransition } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
	closestCenter,
	DndContext,
	KeyboardSensor,
	PointerSensor,
	TouchSensor,
	useSensor,
	useSensors,
	type DragEndEvent,
} from "@dnd-kit/core"
import {
	arrayMove,
	rectSortingStrategy,
	SortableContext,
	sortableKeyboardCoordinates,
	useSortable,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical, Link2, Pencil, Plus, Trash2, X } from "lucide-react"
import { toast } from "sonner"

import { tmdbImage } from "@/tmdb/utils"
import { cn, pad } from "@/lib/utils"
import {
	deleteList,
	reorderList,
	setInList,
	updateList,
} from "@/server/actions/library"
import { Button } from "@/components/ui/button"
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { FilmPicker } from "@/components/library/film-picker"

export type ListFilm = {
	id: number
	title: string
	posterPath: string | null
	year: number | null
}

interface ListEditorProps {
	list: {
		id: string
		title: string
		description: string | null
		ranked: boolean
		isPublic: boolean
	}
	films: ListFilm[]
	editable: boolean
}

function SortableFilm({
	film,
	index,
	ranked,
	editable,
	onRemove,
}: {
	film: ListFilm
	index: number
	ranked: boolean
	editable: boolean
	onRemove: () => void
}) {
	const {
		attributes,
		listeners,
		setNodeRef,
		transform,
		transition,
		isDragging,
	} = useSortable({ id: film.id, disabled: !editable })

	return (
		<li
			ref={setNodeRef}
			style={{ transform: CSS.Transform.toString(transform), transition }}
			className={cn("group relative", isDragging && "z-20 opacity-90")}
		>
			<div
				className={cn(
					"relative aspect-poster overflow-hidden bg-muted transition-shadow",
					isDragging && "shadow-2xl ring-2 ring-primary"
				)}
			>
				<Link
					href={`/movie/${film.id}`}
					draggable={false}
					className="absolute inset-0"
				>
					{film.posterPath && (
						<Image
							src={tmdbImage.poster(film.posterPath, "w342")}
							alt={film.title}
							fill
							unoptimized
							className="object-cover"
							draggable={false}
						/>
					)}
				</Link>
				{editable && (
					<>
						<button
							type="button"
							{...attributes}
							{...listeners}
							aria-label={`Reorder ${film.title}`}
							className="absolute top-2 left-2 grid size-8 cursor-grab touch-none place-items-center bg-background/90 opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 focus-visible:opacity-100 active:cursor-grabbing"
						>
							<GripVertical className="size-4" />
						</button>
						<button
							type="button"
							onClick={onRemove}
							aria-label={`Remove ${film.title}`}
							className="absolute top-2 right-2 grid size-8 place-items-center bg-background/90 opacity-0 backdrop-blur transition group-hover:opacity-100 hover:bg-primary hover:text-primary-foreground focus-visible:opacity-100"
						>
							<X className="size-4" />
						</button>
					</>
				)}
			</div>
			<div className="mt-3 flex items-baseline gap-2 border-t border-rule pt-2.5">
				{ranked && (
					<span className="label-caps text-primary tabular-nums">
						{pad(index + 1)}
					</span>
				)}
				<Link
					href={`/movie/${film.id}`}
					className="line-clamp-2 text-sm leading-snug font-medium hover:text-primary"
				>
					{film.title}
				</Link>
			</div>
			<p className="mt-1 label-caps text-muted-foreground">
				{film.year ?? "—"}
			</p>
		</li>
	)
}

export function ListEditor({
	list,
	films: initialFilms,
	editable,
}: ListEditorProps) {
	const router = useRouter()
	const [films, setFilms] = useState(initialFilms)
	const [pickerOpen, setPickerOpen] = useState(false)
	const [editOpen, setEditOpen] = useState(false)
	const [form, setForm] = useState({
		title: list.title,
		description: list.description ?? "",
		ranked: list.ranked,
		isPublic: list.isPublic,
	})
	const [pending, startTransition] = useTransition()

	const [lastInitial, setLastInitial] = useState(initialFilms)
	if (lastInitial !== initialFilms) {
		setLastInitial(initialFilms)
		setFilms(initialFilms)
	}

	const sensors = useSensors(
		useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
		useSensor(TouchSensor, {
			activationConstraint: { delay: 180, tolerance: 6 },
		}),
		useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
	)

	const onDragEnd = async ({ active, over }: DragEndEvent) => {
		if (!over || active.id === over.id) return
		const previous = films
		const next = arrayMove(
			films,
			films.findIndex((f) => f.id === active.id),
			films.findIndex((f) => f.id === over.id)
		)
		setFilms(next)
		const result = await reorderList(
			list.id,
			next.map((f) => f.id)
		)
		if (!result.ok) {
			setFilms(previous)
			toast.error(result.error)
		}
	}

	const remove = async (film: ListFilm) => {
		const previous = films
		setFilms(films.filter((f) => f.id !== film.id))
		const result = await setInList(list.id, film.id, false)
		if (!result.ok) {
			setFilms(previous)
			return void toast.error(result.error)
		}
		toast(`Removed ${film.title}`, {
			action: {
				label: "Undo",
				onClick: async () => {
					setFilms(previous)
					await setInList(list.id, film.id, true)
					await reorderList(
						list.id,
						previous.map((f) => f.id)
					)
				},
			},
		})
	}

	const share = async () => {
		await navigator.clipboard.writeText(window.location.href)
		toast("Link copied", {
			description: list.isPublic
				? "Anyone with the link can view this list."
				: "This list is private — make it public to share.",
		})
	}

	return (
		<>
			<div className="container flex flex-wrap gap-2 pt-8">
				{editable && (
					<>
						<Button onClick={() => setPickerOpen(true)}>
							<Plus /> Add films
						</Button>
						<Button variant="outline" onClick={() => setEditOpen(true)}>
							<Pencil /> Edit details
						</Button>
					</>
				)}
				<Button variant="outline" onClick={share}>
					<Link2 /> Copy link
				</Button>
				{editable && films.length > 1 && (
					<span className="ml-auto self-center label-caps text-muted-foreground">
						Drag posters to reorder — it saves instantly
					</span>
				)}
			</div>

			<div className="container pt-8">
				{films.length === 0 ? (
					<div className="grid place-items-center border border-dashed border-border py-24 text-center">
						<p className="text-xl font-medium tracking-tight">
							This list is empty.
						</p>
						{editable && (
							<Button className="mt-4" onClick={() => setPickerOpen(true)}>
								<Plus /> Add the first film
							</Button>
						)}
					</div>
				) : (
					<DndContext
						sensors={sensors}
						collisionDetection={closestCenter}
						onDragEnd={onDragEnd}
					>
						<SortableContext
							items={films.map((f) => f.id)}
							strategy={rectSortingStrategy}
						>
							<ol className="grid-list">
								{films.map((film, i) => (
									<SortableFilm
										key={film.id}
										film={film}
										index={i}
										ranked={list.ranked}
										editable={editable}
										onRemove={() => remove(film)}
									/>
								))}
							</ol>
						</SortableContext>
					</DndContext>
				)}
			</div>

			{editable && (
				<>
					<FilmPicker
						open={pickerOpen}
						onOpenChange={setPickerOpen}
						title={`Add to “${list.title}”`}
						multiple
						chosen={films.map((f) => f.id)}
						onPick={async (hit) => {
							if (films.some((f) => f.id === hit.id)) return
							const film: ListFilm = {
								id: hit.id,
								title: hit.title,
								posterPath: hit.image,
								year: Number(hit.subtitle) || null,
							}
							setFilms((f) => [...f, film])
							const result = await setInList(list.id, hit.id, true)
							if (!result.ok) {
								setFilms((f) => f.filter((x) => x.id !== hit.id))
								toast.error(result.error)
							} else toast(`Added ${hit.title}`)
						}}
					/>

					<Dialog open={editOpen} onOpenChange={setEditOpen}>
						<DialogContent className="sm:max-w-lg">
							<DialogHeader className="text-left">
								<DialogTitle className="text-2xl font-semibold tracking-tight">
									Edit list
								</DialogTitle>
								<DialogDescription>
									Name, notes and visibility.
								</DialogDescription>
							</DialogHeader>
							<div className="space-y-4">
								<label className="block space-y-2">
									<span className="label-caps text-muted-foreground">Name</span>
									<Input
										value={form.title}
										onChange={(e) =>
											setForm({ ...form, title: e.target.value })
										}
										className="rounded-none"
									/>
								</label>
								<label className="block space-y-2">
									<span className="label-caps text-muted-foreground">
										Description
									</span>
									<Textarea
										value={form.description}
										onChange={(e) =>
											setForm({ ...form, description: e.target.value })
										}
										rows={3}
										className="rounded-none"
									/>
								</label>
								<label className="flex items-center justify-between gap-4">
									<span>
										<span className="block text-sm font-medium">Ranked</span>
										<span className="text-xs text-muted-foreground">
											Show 01, 02, 03… next to each film
										</span>
									</span>
									<Switch
										checked={form.ranked}
										onCheckedChange={(ranked) => setForm({ ...form, ranked })}
									/>
								</label>
								<label className="flex items-center justify-between gap-4">
									<span>
										<span className="block text-sm font-medium">Public</span>
										<span className="text-xs text-muted-foreground">
											Anyone with the link can view it
										</span>
									</span>
									<Switch
										checked={form.isPublic}
										onCheckedChange={(isPublic) =>
											setForm({ ...form, isPublic })
										}
									/>
								</label>
							</div>
							<DialogFooter className="flex-row justify-between sm:justify-between">
								<Button
									variant="link"
									className="text-muted-foreground"
									onClick={() =>
										startTransition(async () => {
											if (
												!confirm(
													`Delete “${list.title}”? This can't be undone.`
												)
											)
												return
											const result = await deleteList(list.id)
											if (!result.ok) return void toast.error(result.error)
											toast(`Deleted “${list.title}”`)
											router.push("/lists")
										})
									}
								>
									<Trash2 /> Delete list
								</Button>
								<Button
									disabled={pending || !form.title.trim()}
									onClick={() =>
										startTransition(async () => {
											const result = await updateList(list.id, form)
											if (!result.ok) return void toast.error(result.error)
											setEditOpen(false)
											toast("List updated")
										})
									}
								>
									Save
								</Button>
							</DialogFooter>
						</DialogContent>
					</Dialog>
				</>
			)}
		</>
	)
}
