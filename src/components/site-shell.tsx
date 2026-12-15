import type { PropsWithChildren } from "react"

import { getLibrarySnapshot } from "@/server/library/queries"
import { currentUserId } from "@/server/library/session"
import { Footer } from "@/components/footer/footer"
import { Header } from "@/components/header/header"
import { CommandPalette } from "@/components/library/command-palette"
import { LibraryProvider } from "@/components/library/library-provider"

export async function SiteShell({ children }: Readonly<PropsWithChildren>) {
	const userId = await currentUserId()
	const snapshot = userId ? await getLibrarySnapshot(userId) : null

	return (
		<LibraryProvider snapshot={snapshot} signedIn={!!userId}>
			<Header signedIn={!!userId} />
			<main className="relative flex-1">{children}</main>
			<Footer />
			<CommandPalette />
		</LibraryProvider>
	)
}
