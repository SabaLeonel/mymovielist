/** @type {import("prettier").Config} */
const config = {
	endOfLine: "lf",
	semi: false,
	singleQuote: false,
	useTabs: true,
	tabWidth: 2,
	trailingComma: "es5",
	plugins: ["prettier-plugin-tailwindcss"],
	tailwindStylesheet: "./src/styles/globals.css",
	tailwindFunctions: ["cn", "cva"],
}

export default config
