import { expect, test } from "@playwright/test"
import {
  openGamePage,
  openSettingsPage,
  readPlayerTile,
  waitForGameplayCanvas,
  waitForRollSettled,
} from "./player-test-utils"

async function waitForGameplayReady(page: import("@playwright/test").Page) {
  await waitForGameplayCanvas(page)
  await page.locator("#scene-game-canvas-root").click()
}

test.describe("keyboard rolling", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/")
    await expect(page.locator("canvas").first()).toBeAttached({
      timeout: 30_000,
    })
    await waitForGameplayReady(page)
  })

  test("rolls one tile on W and returns to idle", async ({ page }) => {
    const start = await readPlayerTile(page)
    await page.keyboard.press("KeyW")
    await waitForRollSettled(page)
    const end = await readPlayerTile(page)
    const deltaX = Math.abs(end.tileX - start.tileX)
    const deltaZ = Math.abs(end.tileZ - start.tileZ)
    expect(deltaX + deltaZ).toBe(1)
  })

  test("rapid direction changes keep a single rook step per idle window", async ({
    page,
  }) => {
    const start = await readPlayerTile(page)
    await page.evaluate(() => {
      window.dispatchEvent(
        new KeyboardEvent("keydown", { code: "ArrowUp", bubbles: true })
      )
      window.dispatchEvent(
        new KeyboardEvent("keydown", { code: "ArrowRight", bubbles: true })
      )
    })
    await waitForRollSettled(page)
    const end = await readPlayerTile(page)
    const steps =
      Math.abs(end.tileX - start.tileX) + Math.abs(end.tileZ - start.tileZ)
    expect(steps).toBe(1)
  })

  test("does not roll while on the settings page", async ({ page }) => {
    const before = await readPlayerTile(page)
    await openSettingsPage(page)
    await page.keyboard.press("ArrowUp")
    await page.waitForTimeout(500)
    await openGamePage(page)
    const after = await readPlayerTile(page)
    expect(after.tileX).toBe(before.tileX)
    expect(after.tileZ).toBe(before.tileZ)
  })
})

test.describe("theme independence", () => {
  test("canvas remains mounted after toggling appearance theme", async ({
    page,
  }) => {
    await page.goto("/")
    await expect(page.locator("canvas").first()).toBeAttached({
      timeout: 30_000,
    })
    await page.goto("/settings")
    await expect(page.locator('[data-slot="shell-settings-page"]')).toBeVisible({
      timeout: 30_000,
    })
    await page.getByRole("button", { name: "Dark" }).click()
    await page.goto("/")
    await expect(page.locator("canvas").first()).toBeAttached()
    await waitForGameplayReady(page)
  })
})