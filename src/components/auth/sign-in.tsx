import Link from "next/link"

import { Button } from "@/components/ui/button"

export function SignIn({ className }: { className?: string }) {
	return (
		<Button asChild variant="default" className={className}>
			<Link href="/auth/sign-in">Sign in</Link>
		</Button>
	)
}
