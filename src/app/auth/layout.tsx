import type { PropsWithChildren } from "react"
import Link from "next/link"

import { Wordmark } from "@/components/brand/wordmark"

export default function Layout({ children }: Readonly<PropsWithChildren>) {
	return (
		<div className="grid min-h-screen lg:grid-cols-2">
			<aside className="relative hidden flex-col justify-between bg-primary p-12 text-primary-foreground lg:flex">
				<p className="label-caps">mymovielist — Index of films</p>
				<p className="text-[clamp(3.5rem,6vw,6.5rem)] leading-[0.88] font-semibold tracking-[-0.05em]">
					Every film.
					<br />
					In order.
				</p>
				<p className="label-caps opacity-80">Data by The Movie Database</p>
			</aside>
			<main className="flex flex-col">
				<div className="flex h-16 items-center border-b border-rule px-6 md:px-12">
					<Link href="/">
						<Wordmark />
					</Link>
				</div>
				<div className="flex flex-1 items-center px-6 py-16 md:px-12">
					<div className="w-full max-w-sm">{children}</div>
				</div>
			</main>
		</div>
	)
}
