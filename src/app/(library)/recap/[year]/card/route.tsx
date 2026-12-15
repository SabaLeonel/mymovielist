/* eslint-disable @next/next/no-img-element -- ImageResponse renders plain <img> */
import { ImageResponse } from "next/og"

import { getUserPrefs } from "@/server/library/queries"
import { criticType, getRecap } from "@/server/library/recap"
import { currentUserId } from "@/server/library/session"
import { tmdbImage } from "@/tmdb/utils"

const RED = "#e0301e"
const INK = "#111111"
const MUTED = "#6b6b6b"
const RULE = "#111111"

const W = 1080
const H = 1350

function Stat({ value, label }: { value: string; label: string }) {
	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				flex: 1,
				borderTop: `3px solid ${RULE}`,
				paddingTop: 14,
			}}
		>
			<div style={{ fontSize: 72, fontWeight: 700, letterSpacing: -3 }}>
				{value}
			</div>
			<div
				style={{
					fontSize: 22,
					color: MUTED,
					textTransform: "uppercase",
					letterSpacing: 2,
				}}
			>
				{label}
			</div>
		</div>
	)
}

function Line({ label, value }: { label: string; value: string }) {
	return (
		<div
			style={{
				display: "flex",
				justifyContent: "space-between",
				borderTop: `1px solid ${RULE}`,
				paddingTop: 12,
				fontSize: 30,
			}}
		>
			<span
				style={{
					color: MUTED,
					textTransform: "uppercase",
					letterSpacing: 2,
					fontSize: 22,
				}}
			>
				{label}
			</span>
			<span style={{ fontWeight: 700 }}>{value}</span>
		</div>
	)
}

/** A 1080×1350 share card of the signed-in user's year in review. */
export async function GET(_req: Request, ctx: RouteContext<"/recap/[year]/card">) {
	const userId = await currentUserId()
	if (!userId) return new Response("Unauthorized", { status: 401 })

	const { year: raw } = await ctx.params
	const year = Number(raw)
	if (!/^\d{4}$/.test(raw) || year > new Date().getUTCFullYear())
		return new Response("Not found", { status: 404 })

	const [recap, prefs] = await Promise.all([
		getRecap(userId, year),
		getUserPrefs(userId),
	])
	const posters = recap.topRated.filter((f) => f.posterPath).slice(0, 4)
	const persona = criticType(recap.averageGap)
	const earned = recap.badges.filter((b) => b.earned)

	return new ImageResponse(
		(
			<div
				style={{
					width: "100%",
					height: "100%",
					display: "flex",
					flexDirection: "column",
					background: "#ffffff",
					color: INK,
					padding: 72,
				}}
			>
				<div
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "baseline",
						fontSize: 28,
					}}
				>
					<div style={{ display: "flex", fontWeight: 700 }}>
						<span>mymovie</span>
						<span style={{ color: RED }}>list</span>
					</div>
					<span
						style={{ color: MUTED, textTransform: "uppercase", letterSpacing: 2 }}
					>
						{prefs.name ?? "Year in review"}
					</span>
				</div>

				<div
					style={{
						display: "flex",
						flexDirection: "column",
						marginTop: 32,
						lineHeight: 0.9,
					}}
				>
					<span
						style={{
							fontSize: 220,
							fontWeight: 700,
							letterSpacing: -12,
							color: RED,
						}}
					>
						{year}
					</span>
					<span style={{ fontSize: 100, fontWeight: 700, letterSpacing: -5 }}>
						in film.
					</span>
				</div>

				<div style={{ display: "flex", gap: 32, marginTop: 40 }}>
					<Stat value={recap.films.toLocaleString("en")} label="Films" />
					<Stat value={recap.hours.toLocaleString("en")} label="Hours" />
					<Stat
						value={recap.avgRating ? `${recap.avgRating.toFixed(1)}/5` : "—"}
						label="Avg rating"
					/>
				</div>

				{posters.length > 0 && (
					<div style={{ display: "flex", gap: 24, marginTop: 40 }}>
						{posters.map((f) => (
							<img
								key={f.id}
								src={tmdbImage.poster(f.posterPath!, "w500")}
								alt=""
								width={200}
								height={300}
								style={{ objectFit: "cover" }}
							/>
						))}
					</div>
				)}

				<div
					style={{
						display: "flex",
						flexDirection: "column",
						gap: 14,
						marginTop: "auto",
					}}
				>
					{recap.topGenres[0] && (
						<Line label="Top genre" value={recap.topGenres[0].label} />
					)}
					{recap.topDirectors[0] && (
						<Line label="Top director" value={recap.topDirectors[0].label} />
					)}
					{persona && <Line label="Critic type" value={persona} />}
					<Line
						label="Badges"
						value={`${earned.length} / ${recap.badges.length}`}
					/>
				</div>
			</div>
		),
		{
			width: W,
			height: H,
			headers: { "Cache-Control": "private, max-age=300" },
		}
	)
}
