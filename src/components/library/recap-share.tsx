"use client"

import { useState } from "react"
import { Download, Share2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"

/** Share the year-in-review card as an image, or download it where sharing files isn't supported. */
export function RecapShare({ year }: { year: number }) {
	const [busy, setBusy] = useState(false)
	const src = `/recap/${year}/card`
	const filename = `mymovielist-${year}.png`

	async function share() {
		setBusy(true)
		try {
			const res = await fetch(src)
			if (!res.ok) throw new Error(String(res.status))
			const file = new File([await res.blob()], filename, { type: "image/png" })
			if (navigator.canShare?.({ files: [file] })) {
				await navigator.share({ files: [file], title: `My ${year} in film` })
			} else {
				const url = URL.createObjectURL(file)
				const a = Object.assign(document.createElement("a"), {
					href: url,
					download: filename,
				})
				a.click()
				URL.revokeObjectURL(url)
				toast.success("Image downloaded — post it anywhere.")
			}
		} catch (e) {
			if ((e as Error).name !== "AbortError")
				toast.error("Couldn't create the image. Try again.")
		} finally {
			setBusy(false)
		}
	}

	return (
		<>
			<Button onClick={share} disabled={busy}>
				<Share2 /> {busy ? "Preparing…" : "Share your year"}
			</Button>
			<Button variant="outline" asChild>
				<a href={src} download={filename}>
					<Download /> Download card
				</a>
			</Button>
		</>
	)
}
