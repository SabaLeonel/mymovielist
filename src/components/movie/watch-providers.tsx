import Image from "next/image"

import type { WatchProvider, WatchProviderRegion } from "@/tmdb/models"
import { tmdbImage } from "@/tmdb/utils"
import { getCountryName } from "@/lib/utils"

const groups: {
	key: keyof Omit<WatchProviderRegion, "link">
	label: string
}[] = [
	{ key: "flatrate", label: "Stream" },
	{ key: "free", label: "Free" },
	{ key: "ads", label: "With ads" },
	{ key: "rent", label: "Rent" },
	{ key: "buy", label: "Buy" },
]

export function WatchProviders({
	data,
	region,
}: {
	data?: WatchProviderRegion
	region: string
}) {
	const rows = groups
		.map((g) => ({
			...g,
			items: (data?.[g.key] as WatchProvider[] | undefined) ?? [],
		}))
		.filter((g) => g.items.length)

	if (!data || !rows.length) {
		return (
			<p className="text-muted-foreground">
				Not available to stream, rent or buy in{" "}
				{getCountryName(region) ?? region} right now.
			</p>
		)
	}

	return (
		<div>
			<dl className="divide-y divide-border border-y border-border">
				{rows.map((row) => (
					<div
						key={row.key}
						className="grid grid-cols-12 items-center gap-5 py-4"
					>
						<dt className="col-span-12 label-caps text-muted-foreground sm:col-span-2">
							{row.label}
						</dt>
						<dd className="col-span-12 flex flex-wrap gap-2 sm:col-span-10">
							{row.items
								.sort((a, b) => a.display_priority - b.display_priority)
								.slice(0, 10)
								.map((p) => (
									<a
										key={p.provider_id}
										href={data.link}
										target="_blank"
										rel="noreferrer"
										title={p.provider_name}
										className="flex items-center gap-2 border border-border py-1 pr-3 pl-1 text-sm transition-colors hover:border-foreground"
									>
										<span className="relative size-7 shrink-0 overflow-hidden">
											<Image
												src={tmdbImage.logo(p.logo_path, "w92")}
												alt=""
												fill
												unoptimized
											/>
										</span>
										{p.provider_name}
									</a>
								))}
						</dd>
					</div>
				))}
			</dl>
			<p className="mt-4 label-caps text-muted-foreground">
				{getCountryName(region)} · Availability data by JustWatch
			</p>
		</div>
	)
}
