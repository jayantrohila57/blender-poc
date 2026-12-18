import { expect, test } from "@playwright/test"

test.describe("home shell and canvas", () => {
  test("loads the game page and exposes the viewport canvas host", async ({
    page,
  }) => {
    await page.goto("/")

    await expect(page.locator("main")).toBeVisible({ timeout: 30_000 })

    // R3F canvas mounts client-side inside the shell inset (no GPU assertions in CI).
    await expect(page.locator("canvas").first()).toBeAttached({
      timeout: 30_000,
    })
  })
})