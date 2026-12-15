import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

const badgeVariants = cva(
	"inline-flex w-fit shrink-0 items-center justify-center gap-1 border px-2 py-1 font-mono text-[0.6875rem] leading-none tracking-[0.06em] whitespace-nowrap uppercase transition-colors focus-visible:ring-2 focus-visible:ring-ring [&>svg]:pointer-events-none [&>svg]:size-3",
	{
		variants: {
			variant: {
				default: "border-primary bg-primary text-primary-foreground",
				secondary: "border-border bg-secondary text-secondary-foreground",
				destructive: "border-destructive bg-destructive text-white",
				outline:
					"border-foreground text-foreground [a&]:hover:bg-foreground [a&]:hover:text-background",
				ghost: "border-transparent [a&]:hover:bg-accent",
				link: "border-transparent text-primary underline-offset-4 [a&]:hover:underline",
			},
		},
		defaultVariants: {
			variant: "default",
		},
	}
)

function Badge({
	className,
	variant = "default",
	asChild = false,
	...props
}: React.ComponentProps<"span"> &
	VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
	const Comp = asChild ? Slot.Root : "span"

	return (
		<Comp
			data-slot="badge"
			data-variant={variant}
			className={cn(badgeVariants({ variant }), className)}
			{...props}
		/>
	)
}

export { Badge, badgeVariants }
