"use client"

import Image from "next/image"
import Link from "next/link"
import { signOut } from "next-auth/react"

import { Button } from "@/components/ui/button"
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover"

interface UserMenuProps {
	name?: string | null
	email?: string | null
	image?: string | null
}

export function UserMenu({ name, email, image }: UserMenuProps) {
	const label = name || email || "Account"
	const initial = label.charAt(0).toUpperCase()

	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button
					variant="ghost"
					className="gap-2.5 px-2"
					aria-label="Account menu"
				>
					<span className="relative grid size-7 place-items-center overflow-hidden bg-foreground text-xs font-semibold text-background">
						{image ? (
							<Image
								src={image}
								alt=""
								fill
								sizes="28px"
								unoptimized
								className="object-cover"
							/>
						) : (
							initial
						)}
					</span>
					<span className="hidden max-w-32 truncate text-sm xl:inline">
						{name ?? email}
					</span>
				</Button>
			</PopoverTrigger>
			<PopoverContent
				align="end"
				className="w-64 rounded-none border-rule p-0 shadow-none"
			>
				<div className="border-b border-border px-4 py-3">
					<p className="label-caps text-muted-foreground">Signed in as</p>
					<p className="mt-1 truncate text-sm font-medium">{label}</p>
					{name && email && (
						<p className="truncate text-xs text-muted-foreground">{email}</p>
					)}
				</div>
				<nav className="border-b border-border py-1">
					{[
						["Profile & stats", "/profile"],
						["Year in review", "/recap"],
						["Friends", "/friends"],
						["Diary", "/diary"],
						["Watchlist", "/watchlist"],
						["Lists", "/lists"],
						["Settings & import", "/settings"],
					].map(([label, href]) => (
						<Link
							key={href}
							href={href}
							className="block px-4 py-2 text-sm hover:bg-accent hover:text-primary"
						>
							{label}
						</Link>
					))}
				</nav>
				<button
					type="button"
					onClick={() => signOut({ redirectTo: "/" })}
					className="w-full px-4 py-3 text-left text-sm hover:bg-accent hover:text-primary"
				>
					Sign out
				</button>
			</PopoverContent>
		</Popover>
	)
}
