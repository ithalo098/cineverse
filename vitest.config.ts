import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@backend": path.resolve(__dirname, "backend/src"),
      "@frontend": path.resolve(__dirname, "frontend/src"),
    },
  },
  test: {
    globals: false,
    environment: "node",
    testTimeout: 30000,
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}", "tests/**/*.spec.{ts,tsx}"],
    exclude: ["tests/e2e/**", "node_modules/**"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "json-summary"],
      reportsDirectory: "./coverage",
      // Metas aplicadas aos módulos de negócio cobertos pelos testes unitários.
      include: [
        "backend/src/services/catalog.service.ts",
        "backend/src/services/tmdb.service.ts",
        "backend/src/services/posters.service.ts",
        "backend/src/lib/password.ts",
        "backend/src/lib/validation.ts",
        "backend/src/lib/jwt.ts",
        "backend/src/lib/errors.ts",
      ],
      thresholds: { statements: 80, branches: 75, functions: 80, lines: 80 },
    },
  },
});
