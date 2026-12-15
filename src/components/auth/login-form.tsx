"use client"

import { useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react"
import { signIn } from "next-auth/react"
import { useForm } from "react-hook-form"
import type { z } from "zod"

import { login } from "@/server/actions/login"
import { LoginSchema } from "@/server/schemas/auth"
import { Button } from "@/components/ui/button"
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Social } from "@/components/auth/social"
import { FormError } from "@/components/form-error"

type LoginValues = z.infer<typeof LoginSchema>

interface LoginFormProps {
	initialError?: string
	redirectTo?: string
}

export const LoginForm = ({
	initialError,
	redirectTo = "/",
}: LoginFormProps) => {
	const [showForm, setShowForm] = useState(false)
	const [isPending, startTransition] = useTransition()
	const [error, setError] = useState<string | undefined>(initialError)

	const form = useForm<LoginValues>({
		resolver: zodResolver(LoginSchema),
		defaultValues: { email: "" },
	})

	const onSubmit = (values: LoginValues) => {
		setError(undefined)
		startTransition(async () => {
			const result = await login(values, redirectTo)
			if (result?.error) setError(result.error)
		})
	}

	const handleSignIn = (provider: "google" | "42-school") => {
		setError(undefined)
		startTransition(async () => {
			await signIn(provider, { redirectTo })
		})
	}

	return (
		<div className="animate-rise">
			<p className="label-caps text-primary">
				{showForm ? "02 — Email" : "01 — Sign in"}
			</p>
			<h1 className="mt-3 text-4xl leading-none font-semibold tracking-[-0.04em]">
				{showForm ? "Your email address" : "Welcome back"}
			</h1>
			<p className="mt-3 text-sm text-muted-foreground">
				{showForm
					? "We'll send a one-time magic link to sign you in."
					: "Sign in to keep your personal film list."}
			</p>

			<div className="mt-10">
				{showForm ? (
					<Form {...form}>
						<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
							<FormField
								control={form.control}
								name="email"
								render={({ field }) => (
									<FormItem>
										<FormLabel className="label-caps text-muted-foreground">
											Email
										</FormLabel>
										<FormControl>
											<Input
												className="h-12 rounded-none px-4"
												type="email"
												autoComplete="email"
												disabled={isPending}
												placeholder="you@example.com"
												{...field}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormError message={error} />
							<Button
								type="submit"
								size="lg"
								className="w-full justify-between"
								disabled={isPending}
							>
								{isPending ? "Sending…" : "Send magic link"}
								{isPending ? (
									<Loader2 className="animate-spin" />
								) : (
									<ArrowRight />
								)}
							</Button>
							<Button
								variant="link"
								type="button"
								onClick={() => setShowForm(false)}
							>
								<ArrowLeft /> Other options
							</Button>
						</form>
					</Form>
				) : (
					<div className="space-y-2">
						{error && <FormError message={error} />}
						<Social disable={isPending} onSignIn={handleSignIn} />
						<div className="flex items-center gap-3 py-3 label-caps text-muted-foreground">
							<span className="h-px flex-1 bg-border" /> or{" "}
							<span className="h-px flex-1 bg-border" />
						</div>
						<Button
							size="lg"
							className="w-full justify-between"
							disabled={isPending}
							onClick={() => setShowForm(true)}
						>
							Continue with email <ArrowRight />
						</Button>
						<p className="pt-6 text-xs leading-relaxed text-muted-foreground">
							By continuing you agree to our Terms of Service and Privacy
							Policy.
						</p>
					</div>
				)}
			</div>
		</div>
	)
}
