import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
	return (
		<>
			<Skeleton className="aspect-[21/9] max-h-[70vh] w-full" />
			<div className="container grid grid-cols-12 gap-5 pt-10">
				<div className="col-span-12 space-y-4 lg:col-span-7">
					<Skeleton className="h-4 w-40" />
					<Skeleton className="h-16 w-3/4" />
					<Skeleton className="h-4 w-full" />
					<Skeleton className="h-4 w-5/6" />
					<Skeleton className="h-4 w-2/3" />
				</div>
				<div className="col-span-12 space-y-3 lg:col-span-5">
					<Skeleton className="h-24 w-full" />
					<Skeleton className="h-16 w-full" />
					<Skeleton className="h-12 w-full" />
				</div>
			</div>
		</>
	)
}
