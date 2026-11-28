import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:5173";
const apiURL = process.env.E2E_API_URL ?? "http://localhost:4000/api";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60 * 1000,
  expect: { timeout: 10 * 1000 },
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [["list"], ["html", { outputFolder: "playwright-report", open: "never" }]],
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    extraHTTPHeaders: {},
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "npm run dev --workspace=backend",
      url: `${apiURL}/health`,
      reuseExistingServer: !process.env.CI,
      timeout: 60 * 1000,
      env: { USE_MEMORY_DB: "true", PORT: "4000", JWT_SECRET: "e2e-test-secret-com-pelo-menos-32-caracteres", LOGIN_RATE_LIMIT_MAX: "1000", DISABLE_POSTER_ENRICHMENT: "true" },
    },
    {
      command: "npm run dev --workspace=frontend",
      url: baseURL,
      reuseExistingServer: !process.env.CI,
      timeout: 60 * 1000,
      env: { VITE_API_URL: apiURL },
    },
  ],
});
