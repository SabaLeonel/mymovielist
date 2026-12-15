import { PrismaAdapter } from "@auth/prisma-adapter"
import type { DefaultSession, NextAuthConfig } from "next-auth"
import FortyTwoProvider from "next-auth/providers/42-school"
import GoogleProvider from "next-auth/providers/google"
import Mailgun from "next-auth/providers/mailgun"
import Nodemailer from "next-auth/providers/nodemailer"

import { db } from "@/server/db"

declare module "next-auth" {
	interface Session extends DefaultSession {
		user: {
			id: string
		} & DefaultSession["user"]
	}
}

/**
 * Magic links go through Mailgun in production. Set EMAIL_SERVER (e.g. Mailpit at
 * smtp://127.0.0.1:1025) to send them over SMTP instead, for local development.
 */
const smtp = process.env.EMAIL_SERVER
export const emailProviderId = smtp ? "nodemailer" : "mailgun"

export const authConfig = {
	// Required behind proxies such as Cloudflare Workers, where the host header is forwarded.
	trustHost: true,
	providers: [
		FortyTwoProvider({
			clientId: process.env.FORTY_TWO_CLIENT_ID,
			clientSecret: process.env.FORTY_TWO_CLIENT_SECRET,
		}),
		GoogleProvider({
			// Google only returns verified addresses, so linking to an existing
			// magic-link account with the same email is safe.
			allowDangerousEmailAccountLinking: true,
		}),
		smtp
			? Nodemailer({ server: smtp, from: process.env.EMAIL_FROM })
			: Mailgun({
					from: process.env.EMAIL_FROM,
					apiKey: process.env.AUTH_MAILGUN_KEY,
				}),
	],
	adapter: PrismaAdapter(db),
	pages: {
		signIn: "/auth/sign-in",
		verifyRequest: "/auth/verify",
		error: "/auth/sign-in",
	},
	callbacks: {
		session: ({ session, user }) => ({
			...session,
			user: {
				...session.user,
				id: user.id,
			},
		}),
	},
} satisfies NextAuthConfig
