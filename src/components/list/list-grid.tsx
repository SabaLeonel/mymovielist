import { ListPagination } from "@/components/list/list-pagination"

interface ListGridProps {
	children: React.ReactNode
	currentPage?: number
	totalPages?: number
}

export function ListGrid({ children, currentPage, totalPages }: ListGridProps) {
	return (
		<div className="container pt-10 md:pt-14">
			<div className="grid-list">{children}</div>
			{currentPage && totalPages && totalPages > 1 ? (
				<div className="mt-16 border-t border-rule pt-6">
					<ListPagination currentPage={currentPage} totalPages={totalPages} />
				</div>
			) : null}
		</div>
	)
}

export function pageLabel(section: string, page?: number, total?: number) {
	const max = total ? Math.min(total, 500) : undefined
	return (
		<>
			{section}
			{page ? (
				<>
					<br />
					<span className="tabular-nums">
						Page {String(page).padStart(2, "0")}
						{max ? ` / ${max}` : null}
					</span>
				</>
			) : null}
		</>
	)
}
