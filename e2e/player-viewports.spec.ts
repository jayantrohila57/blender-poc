import { expect, test } from "@playwright/test"
import { waitForGameplayCanvas } from "./player-test-utils"

const VIEWPORTS = [
  { name: "phone", width: 390, height: 844 },
  { name: "tablet", width: 834, height: 1194 },
  { name: "desktop", width: 1280, height: 800 },
] as const

for (const viewport of VIEWPORTS) {
  test.describe(`${viewport.name} viewport`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } })

    test("loads gameplay canvas", async ({ page }) => {
      await page.goto("/")
      await waitForGameplayCanvas(page)
      await expect(page.locator("canvas").first()).toBeAttached()
    })
  })
}