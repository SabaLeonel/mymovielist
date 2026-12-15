import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"

import { filterDiscoverParams } from "@/lib/utils"

export const useFilters = (type: "movie") => {
	const router = useRouter()
	const searchParams = useSearchParams()
	const activeParams = Object.fromEntries(searchParams)

	const [filters, setFilters] = useState<Record<string, any>>({
		...filterDiscoverParams(activeParams),
	})

	const getFilter = (key: string) => {
		return filters[key] ?? undefined
	}

	const setFilter = (value: Record<string, string>) => {
		setFilters({
			...filters,
			...value,
		})
	}

	const pathname = `/${type}/discover`

	const saveFilters = () => {
		const next = new URLSearchParams(
			Object.entries(filters).filter(([, value]) => Boolean(value))
		)
		const sort = searchParams.get("sort_by")
		if (sort) next.set("sort_by", sort)
		router.replace(`${pathname}?${next.toString()}`)
	}

	const clearFilters = () => {
		setFilters({})
		const sort = searchParams.get("sort_by")
		router.replace(sort ? `${pathname}?sort_by=${sort}` : pathname)
	}

	const count = Object.values(filters).filter(Boolean).length

	return {
		filters,
		count,
		getFilter,
		setFilter,
		saveFilters,
		clearFilters,
	}
}
