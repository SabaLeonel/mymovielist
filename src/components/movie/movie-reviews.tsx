import type { Review } from "@/tmdb/models"

const dateFmt = new Intl.DateTimeFormat("en-GB", {
	day: "2-digit",
	month: "short",
	year: "numeric",
})

/** Strip the light markdown TMDB reviews use so they read as plain text. */
const clean = (text: string) =>
	text
		.replace(/\r\n/g, "\n")
		.replace(/<[^>]+>/g, "")
		.replace(/[*_]{1,3}([^*_]+)[*_]{1,3}/g, "$1")
		.trim()

export function MovieReviews({ reviews }: { reviews: Review[] }) {
	return (
		<ol className="divide-y divide-border border-y border-border">
			{reviews.map((review) => {
				const text = clean(review.content)
				const long = text.length > 600
				const rating = review.author_details?.rating

				return (
					<li
						key={review.id}
						className="grid grid-cols-12 gap-x-5 gap-y-3 py-6"
					>
						<div className="col-span-12 lg:col-span-3">
							<p className="font-medium tracking-tight">
								{review.author_details?.name || review.author}
							</p>
							<p className="mt-1 label-caps text-muted-foreground tabular-nums">
								{dateFmt.format(new Date(review.created_at))}
							</p>
							{rating ? (
								<p className="mt-3 font-mono text-2xl tabular-nums">
									{rating.toFixed(0)}
									<span className="text-sm text-muted-foreground">/10</span>
								</p>
							) : null}
						</div>
						<div className="col-span-12 lg:col-span-9">
							{long ? (
								<details className="group">
									<summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
										<p className="leading-relaxed whitespace-pre-line text-foreground/85 group-open:hidden">
											{text.slice(0, 600).trimEnd()}…
										</p>
										<span className="mt-3 inline-block label-caps underline underline-offset-4 group-open:hidden hover:text-primary">
											Read full review
										</span>
									</summary>
									<p className="leading-relaxed whitespace-pre-line text-foreground/85">
										{text}
									</p>
								</details>
							) : (
								<p className="leading-relaxed whitespace-pre-line text-foreground/85">
									{text}
								</p>
							)}
							<a
								href={review.url}
								target="_blank"
								rel="noreferrer"
								className="mt-4 inline-block label-caps text-muted-foreground hover:text-foreground"
							>
								On TMDB ↗
							</a>
						</div>
					</li>
				)
			})}
		</ol>
	)
}
