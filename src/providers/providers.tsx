import { SessionProvider } from "next-auth/react"
import { ThemeProvider } from "next-themes"

import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { TRPCReactProvider } from "@/trpc/react"

export function Providers({ children }: { children: React.ReactNode }) {
	return (
		<SessionProvider>
			<TRPCReactProvider>
				<ThemeProvider
					attribute="class"
					defaultTheme="light"
					enableSystem
					disableTransitionOnChange
				>
					<TooltipProvider>
						{children}
						<Toaster
							position="bottom-center"
							toastOptions={{
								classNames: { toast: "!rounded-none !border-rule" },
							}}
						/>
					</TooltipProvider>
				</ThemeProvider>
			</TRPCReactProvider>
		</SessionProvider>
	)
}
