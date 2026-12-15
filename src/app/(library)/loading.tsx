import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
	return (
		<>
			<div className="container border-b border-rule pt-12 pb-10 md:pt-20 md:pb-14">
				<div className="grid grid-cols-12 gap-5">
					<Skeleton className="col-span-12 h-4 w-24 md:col-span-3" />
					<div className="col-span-12 space-y-4 md:col-span-9">
						<Skeleton className="h-16 w-1/2 md:h-24" />
						<Skeleton className="h-4 w-full max-w-xl" />
					</div>
				</div>
			</div>
			<div className="container space-y-3 pt-10">
				{Array.from({ length: 8 }).map((_, i) => (
					<Skeleton key={i} className="h-16 w-full" />
				))}
			</div>
		</>
	)
}
