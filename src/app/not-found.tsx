import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { SiteShell } from "@/components/site-shell"

export default function NotFound() {
	return (
		<SiteShell>
			<section className="container grid grid-cols-12 gap-x-5 gap-y-8 py-20 md:py-32">
				<p className="col-span-12 label-caps text-primary md:col-span-3 md:pt-6">
					Error — 404
				</p>
				<div className="col-span-12 md:col-span-9">
					<h1 className="text-[clamp(6rem,22vw,20rem)] leading-[0.8] font-semibold tracking-[-0.06em]">
						404
					</h1>
					<p className="mt-8 max-w-md text-lg text-muted-foreground">
						This page isn&apos;t in the index. It may have moved, or never
						existed.
					</p>
					<Button asChild size="lg" className="mt-8">
						<Link href="/">
							Back to the index <ArrowRight />
						</Link>
					</Button>
				</div>
			</section>
		</SiteShell>
	)
}
