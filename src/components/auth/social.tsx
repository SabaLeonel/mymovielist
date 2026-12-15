"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { FaGoogle } from "react-icons/fa"
import { Si42 } from "react-icons/si"

import { Button } from "@/components/ui/button"

type Provider = "google" | "42-school"

interface SocialProps {
	disable: boolean
	onSignIn: (provider: Provider) => void
}

const providers: { id: Provider; label: string; icon: React.ReactNode }[] = [
	{ id: "google", label: "Continue with Google", icon: <FaGoogle /> },
	{ id: "42-school", label: "Continue with 42", icon: <Si42 /> },
]

export const Social: React.FC<SocialProps> = ({ disable, onSignIn }) => {
	const [clicked, setClicked] = useState<Provider | null>(null)

	return (
		<div className="grid w-full gap-2">
			{providers.map((p) => (
				<Button
					key={p.id}
					variant="outline"
					size="lg"
					disabled={disable}
					className="w-full justify-start"
					onClick={() => {
						setClicked(p.id)
						onSignIn(p.id)
					}}
				>
					{clicked === p.id && disable ? (
						<Loader2 className="animate-spin" />
					) : (
						p.icon
					)}
					{p.label}
				</Button>
			))}
		</div>
	)
}
