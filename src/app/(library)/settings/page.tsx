import type { Metadata } from "next"

import { tmdb } from "@/tmdb/api"
import { getUserPrefs } from "@/server/library/queries"
import { requireUserId } from "@/server/library/session"
import { PageHeader } from "@/components/page-header"
import { SettingsForm } from "@/components/library/settings-form"

export const metadata: Metadata = { title: "Settings" }

export default async function SettingsPage() {
	const userId = await requireUserId("/settings")
	const prefs = await getUserPrefs(userId)
	const [regions, providers] = await Promise.all([
		tmdb.providers.regions(),
		tmdb.providers.movieProviders(prefs.region),
	])
	const region = prefs.region

	return (
		<>
			<PageHeader
				eyebrow="You / Settings"
				title="Settings"
				description="Where you watch, and bringing your history with you."
			/>
			<SettingsForm
				region={region}
				regions={regions.results.toSorted((a, b) =>
					a.english_name.localeCompare(b.english_name)
				)}
				providers={providers.results.toSorted(
					(a, b) =>
						(a.display_priorities?.[region] ?? a.display_priority) -
						(b.display_priorities?.[region] ?? b.display_priority)
				)}
				selected={prefs.streamingProviders}
			/>
		</>
	)
}
