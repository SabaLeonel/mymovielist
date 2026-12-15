import type { PropsWithChildren } from "react"

import { SiteShell } from "@/components/site-shell"

export default function Layout({ children }: Readonly<PropsWithChildren>) {
	return <SiteShell>{children}</SiteShell>
}
