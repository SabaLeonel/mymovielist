import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { Button } from "@/components/ui/button"

export const metadata: Metadata = { title: "Check your inbox" }

export default function Page() {
	return (
		<div className="animate-rise">
			<p className="label-caps text-primary">03 — Check your inbox</p>
			<h1 className="mt-3 text-4xl leading-none font-semibold tracking-[-0.04em]">
				Link sent.
			</h1>
			<p className="mt-3 text-sm leading-relaxed text-muted-foreground">
				We&apos;ve emailed you a magic sign-in link. Open it on this device to
				continue.
			</p>

			{process.env.NODE_ENV === "development" && process.env.EMAIL_SERVER ? (
				<Button asChild className="mt-10 w-full">
					<a href="http://localhost:8025" target="_blank" rel="noreferrer">
						Open Mailpit inbox <ArrowUpRight />
					</a>
				</Button>
			) : (
				<div className="mt-10 grid grid-cols-2 gap-2">
					<Button asChild variant="outline">
						<a href="https://mail.google.com" target="_blank" rel="noreferrer">
							Gmail <ArrowUpRight />
						</a>
					</Button>
					<Button asChild variant="outline">
						<a
							href="https://outlook.live.com/mail"
							target="_blank"
							rel="noreferrer"
						>
							Outlook <ArrowUpRight />
						</a>
					</Button>
				</div>
			)}

			<p className="mt-10 border-t border-rule pt-4 text-xs leading-relaxed text-muted-foreground">
				Nothing arrived? Check your spam folder, or{" "}
				<Link
					href="/auth/sign-in"
					className="text-foreground underline underline-offset-4 hover:text-primary"
				>
					try a different address
				</Link>
				.
			</p>
		</div>
	)
}
