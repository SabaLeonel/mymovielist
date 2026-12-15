import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
	return (
		<>
			<div className="container grid grid-cols-12 gap-5 py-12">
				<div className="col-span-12 space-y-4 md:col-span-5">
					<Skeleton className="h-4 w-24" />
					<Skeleton className="h-28 w-full" />
					<Skeleton className="h-4 w-3/4" />
				</div>
				<Skeleton className="col-span-12 aspect-video md:col-span-7" />
			</div>
			<div className="container border-t border-rule py-10">
				<Skeleton className="mb-8 h-10 w-48" />
				<div className="grid grid-cols-2 gap-5 sm:grid-cols-4 lg:grid-cols-6">
					{Array.from({ length: 6 }).map((_, i) => (
						<Skeleton key={i} className="aspect-poster" />
					))}
				</div>
			</div>
		</>
	)
}
