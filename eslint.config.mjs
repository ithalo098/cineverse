// CINEVERSE — ESLint (flat config). Roda com `npm run lint`.
// Só as regras recomendadas do ESLint e do typescript-eslint.
// Formatação não é erro aqui: o lint aponta problema real, não estilo.
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import globals from "globals";

export default tseslint.config(
  {
    ignores: [
      "**/node_modules",
      "**/dist",
      "coverage",
      "playwright-report",
      "test-results",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: [
      "backend/src/**/*.ts",
      "backend/src/**/*.tsx",
      "tests/**/*.ts",
      "tests/**/*.tsx",
    ],
    languageOptions: { globals: globals.node },
  },
  {
    files: ["frontend/src/**/*.ts", "frontend/src/**/*.tsx"],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
);
