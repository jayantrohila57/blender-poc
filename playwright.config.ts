import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: false,
  retries: 0,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command:
      "NEXT_PUBLIC_PLAYER_INPUT_E2E=1 pnpm --filter web build && pnpm --filter web start",
    url: "http://127.0.0.1:3000",
    // Always the E2E production build; do not attach to `pnpm dev` (no injection hooks).
    reuseExistingServer: false,
    timeout: 120_000,
  },
})