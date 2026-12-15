import Link from "next/link"

import { Wordmark } from "@/components/brand/wordmark"
import { MobileNav } from "@/components/header/mobile-nav"
import { SiteNav } from "@/components/header/nav-menu"
import { SearchInput } from "@/components/header/search-input"
import { SiteSettings } from "@/components/header/site-settings"
import { ThemeToggle } from "@/components/header/theme-toggle"

export const Header = ({ signedIn = false }: { signedIn?: boolean }) => {
	return (
		<header className="sticky top-0 z-40 w-full border-b border-rule bg-background/85 backdrop-blur-md">
			<div className="container flex h-16 items-center gap-4 lg:gap-6">
				<Link href="/" aria-label="mymovielist — home" className="shrink-0">
					<Wordmark />
				</Link>

				<SiteNav signedIn={signedIn} />

				<div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-1 sm:gap-2">
					<SearchInput />
					<ThemeToggle />
					<div className="hidden lg:flex">
						<SiteSettings />
					</div>
					<div className="lg:hidden">
						<MobileNav signedIn={signedIn} />
					</div>
				</div>
			</div>
		</header>
	)
}
