import { auth } from "@/server/auth"
import { SignIn } from "@/components/auth/sign-in"
import { UserMenu } from "@/components/auth/user-menu"

export const SiteSettings = async () => {
	const session = await auth()
	return session?.user ? <UserMenu {...session.user} /> : <SignIn />
}
