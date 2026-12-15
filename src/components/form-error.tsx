import { TriangleAlert } from "lucide-react"

export const FormError = ({ message }: { message?: string }) => {
	if (!message) return null
	return (
		<div
			role="alert"
			className="mt-3 flex items-center gap-2 border-l-2 border-destructive py-2 pl-3 text-sm text-destructive"
		>
			<TriangleAlert className="size-4" />
			<p>{message}</p>
		</div>
	)
}
