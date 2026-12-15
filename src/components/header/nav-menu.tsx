"use client"

import Link from "next/link"

import { libraryNav, navigation, type NavItem } from "@/config"
import { cn, pad } from "@/lib/utils"
import { useActiveNav } from "@/hooks"
import {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"

const triggerClass =
	"h-10 bg-transparent px-3 text-sm font-medium hover:bg-transparent hover:text-primary focus:bg-transparent data-[state=open]:bg-transparent data-[state=open]:text-primary data-[active=true]:text-primary"

export const SiteNav = ({ signedIn }: { signedIn: boolean }) => {
	const items = [
		...navigation.items.slice(1),
		...(signedIn ? [libraryNav] : []),
	]
	return (
		<NavigationMenu viewport={false} className="hidden lg:flex">
			<NavigationMenuList className="gap-0">
				{items.map((item) => (
					<SiteNavItem key={item.title} {...item} />
				))}
			</NavigationMenuList>
		</NavigationMenu>
	)
}

const SiteNavItem = ({ title, items, href }: NavItem) => {
	const isActive = useActiveNav(href)

	return (
		<NavigationMenuItem>
			<NavigationMenuTrigger
				data-active={isActive}
				className={cn(triggerClass)}
			>
				{title}
			</NavigationMenuTrigger>
			<NavigationMenuContent className="!rounded-none border border-rule bg-popover p-0 !shadow-none">
				<ul className="grid w-[560px] grid-cols-2">
					{items?.map((item, index) => (
						<li
							key={item.title}
							className="border-b border-border odd:border-r"
						>
							<NavigationMenuLink
								asChild
								className="rounded-none p-0 hover:bg-transparent focus:bg-transparent"
							>
								<Link
									href={item.href}
									className="group flex flex-col gap-2 p-5 transition-colors hover:bg-accent"
								>
									<span className="flex items-baseline gap-3">
										<span className="label-caps text-muted-foreground group-hover:text-primary">
											{pad(index + 1)}
										</span>
										<span className="text-base font-medium tracking-tight">
											{item.title}
										</span>
									</span>
									<span className="line-clamp-2 text-[0.8125rem] leading-snug text-muted-foreground">
										{item.description}
									</span>
								</Link>
							</NavigationMenuLink>
						</li>
					))}
				</ul>
			</NavigationMenuContent>
		</NavigationMenuItem>
	)
}
