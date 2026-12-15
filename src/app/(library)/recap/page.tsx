import { redirect } from "next/navigation"

/** Always lands on the current year's review. */
export default function RecapIndexPage() {
	redirect(`/recap/${new Date().getUTCFullYear()}`)
}
