"use client"

import { useSyncExternalStore } from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"

const subscribe = () => () => {}

export function ThemeToggle() {
	const { resolvedTheme, setTheme } = useTheme()
	const mounted = useSyncExternalStore(
		subscribe,
		() => true,
		() => false
	)
	const isDark = mounted && resolvedTheme === "dark"

	return (
		<Button
			variant="ghost"
			size="icon"
			aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
			onClick={() => setTheme(isDark ? "light" : "dark")}
		>
			{isDark ? <Sun /> : <Moon />}
		</Button>
	)
}
