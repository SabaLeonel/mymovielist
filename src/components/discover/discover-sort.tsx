"use client"

import { ArrowDownWideNarrow, Check } from "lucide-react"

import { cn } from "@/lib/utils"
import { useSort } from "@/hooks"
import { Button } from "@/components/ui/button"
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover"

interface DiscoverSortProps {
	type: "movie" | "tv"
}

export const DiscoverSort: React.FC<DiscoverSortProps> = ({ type }) => {
	const { options, getSort, setSort } = useSort(type)
	const current = options.find((o) => o.value === getSort())

	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button variant="outline">
					<ArrowDownWideNarrow /> {current ? current.label : "Sort"}
				</Button>
			</PopoverTrigger>

			<PopoverContent
				align="end"
				className="w-60 rounded-none border-rule p-0 shadow-none"
			>
				<ul>
					{options.map((option) => {
						const active = getSort() === option.value
						return (
							<li
								key={option.value}
								className="border-b border-border last:border-b-0"
							>
								<button
									type="button"
									onClick={() => setSort(option.value)}
									className={cn(
										"flex w-full items-center justify-between px-4 py-2.5 text-left text-sm hover:bg-accent",
										active && "font-medium text-primary"
									)}
								>
									{option.label}
									{active && <Check className="size-4" />}
								</button>
							</li>
						)
					})}
				</ul>
			</PopoverContent>
		</Popover>
	)
}
