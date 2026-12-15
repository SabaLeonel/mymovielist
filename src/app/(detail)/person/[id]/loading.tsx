import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
	return (
		<div className="container grid grid-cols-12 gap-5 pt-12">
			<Skeleton className="col-span-5 aspect-poster md:col-span-3" />
			<div className="col-span-12 space-y-4 md:col-span-9">
				<Skeleton className="h-4 w-32" />
				<Skeleton className="h-20 w-2/3" />
				{Array.from({ length: 5 }).map((_, i) => (
					<Skeleton key={i} className="h-4 w-full" />
				))}
			</div>
		</div>
	)
}
