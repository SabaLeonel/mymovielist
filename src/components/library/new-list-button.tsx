"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Plus } from "lucide-react"
import { toast } from "sonner"

import { createList } from "@/server/actions/library"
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

export function NewListButton() {
	const router = useRouter()
	const [open, setOpen] = useState(false)
	const [pending, startTransition] = useTransition()
	const [form, setForm] = useState({
		title: "",
		description: "",
		ranked: false,
		isPublic: true,
	})

	const submit = () =>
		startTransition(async () => {
			const result = await createList(form)
			if (!result.ok) return void toast.error(result.error)
			setOpen(false)
			router.push(`/lists/${result.data!.id}`)
		})

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<Button onClick={() => setOpen(true)}>
				<Plus /> New list
			</Button>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader className="text-left">
					<DialogTitle className="text-2xl font-semibold tracking-tight">
						New list
					</DialogTitle>
					<DialogDescription>
						Rank your favourites, plan a marathon, or collect a mood.
					</DialogDescription>
				</DialogHeader>
				<form
					className="space-y-4"
					onSubmit={(e) => {
						e.preventDefault()
						submit()
					}}
				>
					<Input
						autoFocus
						placeholder="e.g. Best of 2026"
						value={form.title}
						onChange={(e) => setForm({ ...form, title: e.target.value })}
						className="h-11 rounded-none text-base"
					/>
					<Textarea
						placeholder="Description (optional)"
						value={form.description}
						onChange={(e) => setForm({ ...form, description: e.target.value })}
						rows={3}
						className="rounded-none"
					/>
					<label className="flex items-center justify-between text-sm">
						Ranked list{" "}
						<Switch
							checked={form.ranked}
							onCheckedChange={(ranked) => setForm({ ...form, ranked })}
						/>
					</label>
					<label className="flex items-center justify-between text-sm">
						Public{" "}
						<Switch
							checked={form.isPublic}
							onCheckedChange={(isPublic) => setForm({ ...form, isPublic })}
						/>
					</label>
					<DialogFooter>
						<Button type="submit" disabled={pending || !form.title.trim()}>
							Create list
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	)
}
