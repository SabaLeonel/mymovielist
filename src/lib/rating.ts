/** Ratings are stored in half-star units (1–10). */
export const toStars = (units?: number | null) => (units ? units / 2 : 0)
export const toUnits = (stars: number) => Math.round(stars * 2)

/** "★★★½" style string for compact display. */
export function starString(units?: number | null) {
	if (!units) return ""
	const full = Math.floor(units / 2)
	if (full === 0) return "½★"
	return "★".repeat(full) + (units % 2 ? "½" : "")
}
