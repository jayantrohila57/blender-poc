import { defineConfig, devices } from "@playwright/test"

/** Dedicated port so `pnpm dev` on 3000 does not block local e2e. */
const E2E_PORT = 3001

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: `http://127.0.0.1:${E2E_PORT}`,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command:
      `NEXT_PUBLIC_PLAYER_INPUT_E2E=1 pnpm --filter web build && pnpm --filter web run start:e2e`,
    url: `http://127.0.0.1:${E2E_PORT}`,
    // Always the E2E production build; do not attach to `pnpm dev` (no injection hooks).
    reuseExistingServer: false,
    timeout: 120_000,
  },
})