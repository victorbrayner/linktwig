import js from "@eslint/js"
import globals from "globals"

export default [
  {
    ignores: ["node_modules/**", "dist/**", ".lighthouseci/**"],
  },
  js.configs.recommended,
  {
    files: ["src/script.js"],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: "script",
      globals: globals.browser,
    },
    rules: {
      "no-unused-vars": ["error", { caughtErrors: "all" }],
    },
  },
  {
    files: ["scripts/**/*.mjs", "eslint.config.js"],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: "module",
      globals: globals.node,
    },
  },
]
