import { z } from "zod"

export const LoginSchema = z.object({
	email: z.email({ error: "Please enter a valid email address" }),
})
