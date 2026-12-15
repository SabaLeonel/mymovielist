"use client"

import Link from "next/link"
import { MenuIcon } from "lucide-react"

import { libraryNav, navigation, siteConfig } from "@/config"
import { pad } from "@/lib/utils"
import { useDialog } from "@/hooks"
import { Button } from "@/components/ui/button"
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet"
import { AuthComponent } from "@/components/auth/auth-component"
import { Wordmark } from "@/components/brand/wordmark"

export const MobileNav = ({ signedIn }: { signedIn: boolean }) => {
	const [open, setOpen] = useDialog()

	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<SheetTrigger asChild>
				<Button size="icon" variant="ghost" aria-label="Open menu">
					<MenuIcon />
				</Button>
			</SheetTrigger>

			<SheetContent
				side="right"
				className="w-full gap-0 overflow-y-auto border-rule sm:max-w-sm"
			>
				<SheetHeader className="border-b border-rule px-6 py-5">
					<SheetTitle asChild>
						<Link href="/">
							<Wordmark />
						</Link>
					</SheetTitle>
					<SheetDescription className="sr-only">
						Site navigation
					</SheetDescription>
				</SheetHeader>

				<nav className="flex-1 px-6">
					{[
						...(signedIn ? [libraryNav] : []),
						...navigation.items.slice(1),
					].map((section) => (
						<div key={section.title} className="border-b border-border py-6">
							<p className="mb-3 label-caps text-muted-foreground">
								{section.title}
							</p>
							<ul className="space-y-1">
								{section.items?.map((item, index) => (
									<li key={item.href}>
										<Link
											href={item.href}
											className="group flex items-baseline gap-3 py-1.5 text-2xl font-medium tracking-tight"
										>
											<span className="label-caps text-muted-foreground group-hover:text-primary">
												{pad(index + 1)}
											</span>
											<span className="transition-colors group-hover:text-primary">
												{item.title}
											</span>
										</Link>
									</li>
								))}
							</ul>
						</div>
					))}
				</nav>

				<div className="space-y-3 px-6 py-6">
					<AuthComponent />
					<Link
						href={siteConfig.links.github}
						target="_blank"
						rel="noreferrer"
						className="block label-caps text-muted-foreground hover:text-foreground"
					>
						Source on GitHub ↗
					</Link>
				</div>
			</SheetContent>
		</Sheet>
	)
}
