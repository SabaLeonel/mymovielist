import { Skeleton } from "@/components/ui/skeleton"

export const ListSkeleton = () => (
	<>
		<div className="container border-b border-rule pt-12 pb-10 md:pt-20 md:pb-14">
			<div className="grid grid-cols-12 gap-5">
				<Skeleton className="col-span-12 h-4 w-24 md:col-span-3" />
				<div className="col-span-12 space-y-4 md:col-span-9">
					<Skeleton className="h-16 w-3/4 md:h-24" />
					<Skeleton className="h-4 w-full max-w-2xl" />
					<Skeleton className="h-4 w-2/3 max-w-xl" />
				</div>
			</div>
		</div>
		<div className="container pt-10 md:pt-14">
			<div className="grid-list">
				{Array.from({ length: 18 }).map((_, i) => (
					<div key={i} className="space-y-3">
						<Skeleton className="aspect-poster w-full" />
						<Skeleton className="h-4 w-3/4" />
						<Skeleton className="h-3 w-1/4" />
					</div>
				))}
			</div>
		</div>
	</>
)
