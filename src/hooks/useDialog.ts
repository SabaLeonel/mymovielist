"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"

/** Open/close state that resets whenever the route changes. */
export const useDialog = () => {
	const pathname = usePathname()
	const [open, setOpen] = useState(false)
	const [lastPath, setLastPath] = useState(pathname)

	if (lastPath !== pathname) {
		setLastPath(pathname)
		setOpen(false)
	}

	return [open, setOpen] as const
}
