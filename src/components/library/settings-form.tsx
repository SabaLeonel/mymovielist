"use client"

import { useEffect, useMemo, useRef, useState, useTransition } from "react"
import Image from "next/image"
import Link from "next/link"
import {
	Check,
	Download,
	FileArchive,
	Loader2,
	Search,
	Upload,
} from "lucide-react"
import { toast } from "sonner"

import type { WatchProvider } from "@/tmdb/models"
import { tmdbImage } from "@/tmdb/utils"
import { readLetterboxd, type LetterboxdSummary } from "@/lib/letterboxd"
import { cn } from "@/lib/utils"
import { finishImport, importLetterboxdBatch } from "@/server/actions/import"
import { updatePreferences } from "@/server/actions/library"
import { Button } from "@/components/ui/button"

interface SettingsFormProps {
	region: string
	regions: { iso_3166_1: string; english_name: string }[]
	providers: WatchProvider[]
	selected: number[]
}

function Block({
	id,
	index,
	title,
	description,
	children,
}: {
	id: string
	index: string
	title: string
	description: React.ReactNode
	children: React.ReactNode
}) {
	return (
		<section
			id={id}
			className="grid scroll-mt-24 grid-cols-12 gap-x-5 gap-y-6 border-t border-rule pt-6"
		>
			<header className="col-span-12 md:col-span-3">
				<p className="label-caps text-primary">{index}</p>
				<h2 className="mt-1 text-xl font-semibold tracking-tight">{title}</h2>
				<p className="mt-1 text-sm text-muted-foreground">{description}</p>
			</header>
			<div className="col-span-12 md:col-span-9">{children}</div>
		</section>
	)
}

export function SettingsForm(props: SettingsFormProps) {
	const [region, setRegion] = useState(props.region)
	const [providers, setProviders] = useState(props.providers)
	const [selected, setSelected] = useState(new Set(props.selected))
	const [filter, setFilter] = useState("")
	const [loadingProviders, setLoadingProviders] = useState(false)
	const [, startSaving] = useTransition()
	const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

	const save = (nextRegion: string, nextSelected: Set<number>) => {
		clearTimeout(saveTimer.current)
		saveTimer.current = setTimeout(() => {
			startSaving(async () => {
				const result = await updatePreferences({
					region: nextRegion,
					streamingProviders: [...nextSelected],
				})
				if (result.ok) toast("Preferences saved", { id: "prefs" })
				else toast.error(result.error, { id: "prefs" })
			})
		}, 500)
	}

	const changeRegion = async (code: string) => {
		setRegion(code)
		setLoadingProviders(true)
		try {
			const res = await fetch(`/api/providers?region=${code}`)
			const json = (await res.json()) as { results: WatchProvider[] }
			setProviders(json.results)
			const available = new Set(json.results.map((p) => p.provider_id))
			const kept = new Set([...selected].filter((id) => available.has(id)))
			setSelected(kept)
			save(code, kept)
		} finally {
			setLoadingProviders(false)
		}
	}

	const toggle = (id: number) => {
		const next = new Set(selected)
		if (next.has(id)) next.delete(id)
		else next.add(id)
		setSelected(next)
		save(region, next)
	}

	const shown = useMemo(() => {
		const q = filter.trim().toLowerCase()
		const list = q
			? providers.filter((p) => p.provider_name.toLowerCase().includes(q))
			: providers.slice(0, 48)
		// Keep chosen services visible even when they'd fall past the cut.
		const extra = q
			? []
			: providers.filter(
					(p) => selected.has(p.provider_id) && !list.includes(p)
				)
		return [...list, ...extra]
	}, [providers, filter, selected])

	return (
		<div className="container space-y-16 pt-12">
			<Block
				id="region"
				index="01"
				title="Region"
				description="Used for “Where to watch” and the watchlist services filter."
			>
				<select
					value={region}
					onChange={(e) => changeRegion(e.target.value)}
					className="h-12 w-full max-w-sm border-b border-foreground bg-transparent text-xl tracking-tight outline-none"
					aria-label="Region"
				>
					{props.regions.map((r) => (
						<option key={r.iso_3166_1} value={r.iso_3166_1}>
							{r.english_name}
						</option>
					))}
				</select>
			</Block>

			<Block
				id="services"
				index="02"
				title="Streaming services"
				description={
					<>
						Pick what you pay for.{" "}
						<span className="tabular-nums">{selected.size}</span> selected —
						saves automatically.
					</>
				}
			>
				<div className="relative mb-4 flex max-w-sm items-center">
					<Search className="absolute left-0 size-4 text-muted-foreground" />
					<input
						value={filter}
						onChange={(e) => setFilter(e.target.value)}
						placeholder={`Search ${providers.length} services…`}
						className="h-10 w-full border-b border-border bg-transparent pl-6 text-sm outline-none focus:border-foreground"
					/>
					{loadingProviders && (
						<Loader2 className="size-4 animate-spin text-muted-foreground" />
					)}
				</div>
				<ul className="grid grid-cols-2 gap-[2px] sm:grid-cols-3 lg:grid-cols-4">
					{shown.map((p) => {
						const on = selected.has(p.provider_id)
						return (
							<li key={p.provider_id}>
								<button
									type="button"
									aria-pressed={on}
									onClick={() => toggle(p.provider_id)}
									className={cn(
										"flex w-full items-center gap-3 p-2.5 text-left text-sm transition-colors",
										on
											? "bg-foreground text-background"
											: "bg-muted/60 hover:bg-muted"
									)}
								>
									<span className="relative size-8 shrink-0 overflow-hidden">
										<Image
											src={tmdbImage.logo(p.logo_path, "w92")}
											alt=""
											fill
											unoptimized
										/>
									</span>
									<span className="min-w-0 flex-1 truncate">
										{p.provider_name}
									</span>
									<Check
										className={cn(
											"size-4 shrink-0 text-primary",
											!on && "invisible"
										)}
									/>
								</button>
							</li>
						)
					})}
				</ul>
				<p className="mt-4 label-caps text-muted-foreground">
					Availability data by JustWatch via TMDB
				</p>
			</Block>

			<Importer />

			<Block
				id="export"
				index="04"
				title="Export"
				description="Your diary, ratings, likes and watchlist as one CSV. It's your data."
			>
				<Button asChild variant="outline">
					<a href="/api/export" download>
						<Download /> Download CSV
					</a>
				</Button>
			</Block>
		</div>
	)
}

type Progress = {
	done: number
	total: number
	matched: number
	logs: number
	unmatched: string[]
}

function Importer() {
	const input = useRef<HTMLInputElement>(null)
	const [summary, setSummary] = useState<LetterboxdSummary | null>(null)
	const [progress, setProgress] = useState<Progress | null>(null)
	const [running, setRunning] = useState(false)
	const [dragging, setDragging] = useState(false)
	const cancelled = useRef(false)

	useEffect(() => {
		if (!running) return
		const warn = (e: BeforeUnloadEvent) => e.preventDefault()
		window.addEventListener("beforeunload", warn)
		return () => window.removeEventListener("beforeunload", warn)
	}, [running])

	const load = async (files: File[]) => {
		try {
			const s = await readLetterboxd(files)
			if (!s.films.length)
				return void toast.error(
					"No Letterboxd data found. Choose the ZIP from Settings → Data → Export your data."
				)
			setSummary(s)
			setProgress(null)
		} catch {
			toast.error("Couldn't read that file.")
		}
	}

	const run = async () => {
		if (!summary) return
		setRunning(true)
		cancelled.current = false
		const total = summary.films.length
		const state: Progress = {
			done: 0,
			total,
			matched: 0,
			logs: 0,
			unmatched: [],
		}
		setProgress({ ...state })
		const BATCH = 25
		for (let i = 0; i < total && !cancelled.current; i += BATCH) {
			const result = await importLetterboxdBatch(
				summary.films.slice(i, i + BATCH)
			)
			if (!result.ok) {
				toast.error(result.error)
				break
			}
			state.done = Math.min(total, i + BATCH)
			state.matched += result.data!.matched
			state.logs += result.data!.logs
			state.unmatched.push(...result.data!.unmatched)
			setProgress({ ...state, unmatched: [...state.unmatched] })
		}
		await finishImport()
		setRunning(false)
		toast(cancelled.current ? "Import stopped" : "Import complete", {
			description: `${state.matched} films matched · ${state.logs} diary entries`,
		})
	}

	const pct = progress ? Math.round((progress.done / progress.total) * 100) : 0

	return (
		<Block
			id="import"
			index="03"
			title="Import from Letterboxd"
			description={
				<>
					On Letterboxd go to Settings → Data → Export your data, then drop the
					ZIP here. Safe to run twice — nothing is duplicated.
				</>
			}
		>
			{!summary ? (
				<button
					type="button"
					onClick={() => input.current?.click()}
					onDragOver={(e) => {
						e.preventDefault()
						setDragging(true)
					}}
					onDragLeave={() => setDragging(false)}
					onDrop={(e) => {
						e.preventDefault()
						setDragging(false)
						void load([...e.dataTransfer.files])
					}}
					className={cn(
						"grid w-full place-items-center border border-dashed py-16 transition-colors",
						dragging
							? "border-primary bg-primary/5"
							: "border-border hover:border-foreground"
					)}
				>
					<span className="flex flex-col items-center gap-2 text-center">
						<FileArchive className="size-8" />
						<span className="text-lg font-medium tracking-tight">
							Drop your Letterboxd ZIP
						</span>
						<span className="text-sm text-muted-foreground">
							or click to choose — CSVs work too
						</span>
					</span>
				</button>
			) : (
				<div className="border border-rule">
					<div className="grid grid-cols-2 gap-[2px] sm:grid-cols-4">
						{[
							["Films", summary.films.length],
							[
								"Diary entries",
								summary.films.reduce((s, f) => s + f.logs.length, 0),
							],
							["Ratings", summary.films.filter((f) => f.rating).length],
							["Watchlist", summary.films.filter((f) => f.watchlist).length],
						].map(([label, value]) => (
							<div key={label} className="p-4">
								<p className="font-mono text-3xl font-semibold tabular-nums">
									{Number(value).toLocaleString()}
								</p>
								<p className="mt-1 label-caps text-muted-foreground">{label}</p>
							</div>
						))}
					</div>

					{progress && (
						<div className="border-t border-rule p-4">
							<div className="flex justify-between text-sm">
								<span>
									{running
										? "Matching films on TMDB…"
										: progress.done === progress.total
											? "Done"
											: "Stopped"}
								</span>
								<span className="font-mono tabular-nums">
									{progress.done}/{progress.total} · {pct}%
								</span>
							</div>
							<div className="mt-2 h-1 bg-muted">
								<div
									className="h-full bg-primary transition-[width] duration-500"
									style={{ width: `${pct}%` }}
								/>
							</div>
							<p className="mt-2 text-sm text-muted-foreground tabular-nums">
								{progress.matched} matched · {progress.logs} diary entries added
								{progress.unmatched.length > 0 &&
									` · ${progress.unmatched.length} not found`}
							</p>
							{!running && progress.unmatched.length > 0 && (
								<details className="mt-3 text-sm">
									<summary className="cursor-pointer">
										Films we couldn&apos;t match
									</summary>
									<ul className="mt-2 max-h-48 columns-2 overflow-y-auto text-muted-foreground">
										{progress.unmatched.map((u) => (
											<li key={u}>{u}</li>
										))}
									</ul>
								</details>
							)}
						</div>
					)}

					<div className="flex flex-wrap gap-2 border-t border-rule p-4">
						{running ? (
							<Button
								variant="outline"
								onClick={() => (cancelled.current = true)}
							>
								Stop
							</Button>
						) : progress?.done === progress?.total && progress ? (
							<>
								<Button asChild>
									<Link href="/profile">See your profile</Link>
								</Button>
								<Button asChild variant="outline">
									<Link href="/diary">Open diary</Link>
								</Button>
							</>
						) : (
							<>
								<Button onClick={run}>
									<Upload /> Import {summary.films.length.toLocaleString()}{" "}
									films
								</Button>
								<Button variant="outline" onClick={() => setSummary(null)}>
									Choose another file
								</Button>
							</>
						)}
						{running && (
							<Loader2 className="size-5 animate-spin self-center text-muted-foreground" />
						)}
					</div>
				</div>
			)}
			<input
				ref={input}
				type="file"
				accept=".zip,.csv"
				multiple
				hidden
				onChange={(e) => {
					void load([...(e.target.files ?? [])])
					e.target.value = ""
				}}
			/>
		</Block>
	)
}
