import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import unusedImports from "eslint-plugin-unused-imports";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
	...nextVitals,
	...nextTs,
	prettier,
	{
		plugins: { "unused-imports": unusedImports },
		rules: {
			"@next/next/no-html-link-for-pages": "off",
			"@typescript-eslint/no-explicit-any": "off",
			"unused-imports/no-unused-imports": "error",
		},
	},
	globalIgnores([
		".next/**",
		".open-next/**",
		".wrangler/**",
		"node_modules/**",
		"next-env.d.ts",
		"cloudflare-env.d.ts",
	]),
]);
