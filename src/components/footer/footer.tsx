import Link from "next/link"

import { navigation, siteConfig } from "@/config"
import { Wordmark } from "@/components/brand/wordmark"
import { Icons } from "@/components/icons"

export function Footer() {
	const year = new Date().getFullYear()

	return (
		<footer className="mt-24 border-t border-rule">
			<div className="container grid grid-cols-12 gap-x-5 gap-y-10 py-14">
				<div className="col-span-12 space-y-4 md:col-span-6 lg:col-span-5">
					<Link href="/">
						<Wordmark />
					</Link>
					<p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
						{siteConfig.description}
					</p>
				</div>

				{navigation.items.slice(1).map((section) => (
					<div
						key={section.title}
						className="col-span-6 sm:col-span-4 md:col-span-2 lg:col-span-2"
					>
						<h3 className="mb-4 label-caps text-muted-foreground">
							{section.title}
						</h3>
						<ul className="space-y-2">
							{section.items?.map((item) => (
								<li key={item.href}>
									<Link
										href={item.href}
										prefetch={false}
										className="text-sm transition-colors hover:text-primary"
									>
										{item.title}
									</Link>
								</li>
							))}
						</ul>
					</div>
				))}
			</div>

			<div className="border-t border-border">
				<div className="container flex flex-col gap-3 py-5 label-caps text-muted-foreground md:flex-row md:items-center md:justify-between">
					<p>
						© {year}{" "}
						<Link
							href={siteConfig.author.web}
							target="_blank"
							className="text-foreground hover:text-primary"
						>
							{siteConfig.author.name}
						</Link>
					</p>
					<div className="flex items-center gap-5">
						<Link
							href={siteConfig.links.tmdb}
							target="_blank"
							className="flex items-center gap-2 hover:text-foreground"
						>
							<Icons.Tmdb className="size-4 fill-current" /> Data by TMDB
						</Link>
						<Link
							href={siteConfig.links.github}
							target="_blank"
							className="flex items-center gap-2 hover:text-foreground"
						>
							<Icons.Github className="size-4 fill-current" /> GitHub
						</Link>
					</div>
				</div>
			</div>
		</footer>
	)
}
