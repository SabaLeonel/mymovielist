import "@/styles/globals.css"

import type { Metadata, Viewport } from "next"
import { Analytics } from "@vercel/analytics/next"
import { GeistMono } from "geist/font/mono"
import { GeistSans } from "geist/font/sans"
import HolyLoader from "holy-loader"

import { siteConfig } from "@/config"
import { cn } from "@/lib/utils"
import { Providers } from "@/providers/providers"

export const metadata: Metadata = {
	title: {
		default: "mymovielist",
		template: "%s — mymovielist",
	},
	description: siteConfig.description,
	icons: [{ rel: "icon", url: "/favicon.ico" }],
}

export const viewport: Viewport = {
	themeColor: [
		{ media: "(prefers-color-scheme: light)", color: "#faf9f7" },
		{ media: "(prefers-color-scheme: dark)", color: "#0f0f0f" },
	],
}

export default function RootLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body
				className={cn(
					"min-h-screen font-sans antialiased",
					GeistSans.variable,
					GeistMono.variable
				)}
			>
				<Providers>
					<HolyLoader
						color="oklch(0.585 0.235 28)"
						height="2px"
						speed={400}
						showSpinner={false}
					/>
					<div className="relative flex min-h-screen flex-col">{children}</div>
					<Analytics />
				</Providers>
			</body>
		</html>
	)
}
