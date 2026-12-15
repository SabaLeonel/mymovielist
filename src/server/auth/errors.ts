/** Human copy for Auth.js error codes appended as ?error= to the sign-in page. */
const messages: Record<string, string> = {
	OAuthAccountNotLinked:
		"That email is already linked to another sign-in method. Use the method you signed up with.",
	OAuthSignin: "Couldn't start sign-in with that provider. Please try again.",
	OAuthCallbackError: "The provider rejected the sign-in. Please try again.",
	AccessDenied: "Access was denied.",
	Verification:
		"This sign-in link has expired or was already used. Request a new one.",
	EmailSignin: "We couldn't send the sign-in email. Please try again.",
	Configuration:
		"Sign-in is misconfigured on the server. Please try again later.",
}

export function authErrorMessage(code?: string | string[]) {
	if (!code || Array.isArray(code)) return undefined
	return messages[code] ?? "Sign-in failed. Please try again."
}
