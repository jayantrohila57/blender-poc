import { expect, test } from "@playwright/test"
import {
  readPlayerTile,
  touchPadPress,
  waitForGameplayCanvas,
  waitForRollSettled,
} from "./player-test-utils"

/** Below `xl` (touch pad on) but above `md` (inspector rail not sheet-only). */
const touchPortrait = { width: 820, height: 1180 }
const touchLandscape = { width: 1180, height: 820 }

async function waitForGameplayReady(page: import("@playwright/test").Page) {
  await waitForGameplayCanvas(page)
  await expect(page.getByTestId("player-touch-pad")).toBeVisible()
}

test.describe("touch directional pad", () => {
  test.use({ viewport: touchPortrait, hasTouch: true })

  test.beforeEach(async ({ page }) => {
    await page.goto("/")
    await expect(page.locator("canvas").first()).toBeAttached({
      timeout: 30_000,
    })
    await waitForGameplayReady(page)
  })

  test("rolls one tile on up press in portrait", async ({ page }) => {
    const start = await readPlayerTile(page)
    await touchPadPress(page, "up")
    await waitForRollSettled(page)
    const end = await readPlayerTile(page)
    const steps =
      Math.abs(end.tileX - start.tileX) + Math.abs(end.tileZ - start.tileZ)
    expect(steps).toBe(1)
  })

  test("does not roll while settings dialog is open", async ({ page }) => {
    await page.getByRole("button", { name: "Open settings" }).click()
    await expect(page.locator('[data-slot="dialog-popup"]')).toBeVisible()
    const before = await readPlayerTile(page)
    await touchPadPress(page, "up")
    await page.waitForTimeout(500)
    const after = await readPlayerTile(page)
    expect(after.tileX).toBe(before.tileX)
    expect(after.tileZ).toBe(before.tileZ)
  })

  test("keyboard still rolls when touch pad is visible", async ({ page }) => {
    const start = await readPlayerTile(page)
    await page.keyboard.press("KeyW")
    await waitForRollSettled(page)
    const end = await readPlayerTile(page)
    const steps =
      Math.abs(end.tileX - start.tileX) + Math.abs(end.tileZ - start.tileZ)
    expect(steps).toBe(1)
  })

  test("touch pad and keyboard both move the cube in one session", async ({
    page,
  }) => {
    const start = await readPlayerTile(page)
    await touchPadPress(page, "up")
    await waitForRollSettled(page)
    const mid = await readPlayerTile(page)
    expect(Math.abs(mid.tileZ - start.tileZ)).toBe(1)

    await page.locator("#scene-game-canvas-root").click()
    await page.keyboard.press("ArrowRight")
    await waitForRollSettled(page)
    const end = await readPlayerTile(page)
    expect(end.tileX - mid.tileX).toBe(1)
  })
})

test.describe("touch pad layout", () => {
  test("is visible in mobile landscape", async ({ page }) => {
    await page.setViewportSize(touchLandscape)
    await page.goto("/")
    await expect(page.getByTestId("player-touch-pad")).toBeVisible({
      timeout: 30_000,
    })
  })
})

test.describe("small-phone touch", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test("touch pad is visible and rolls one tile at 390px width", async ({
    page,
  }) => {
    await page.goto("/")
    await waitForGameplayCanvas(page)
    await expect(page.getByTestId("player-touch-pad")).toBeVisible()
    const start = await readPlayerTile(page)
    await touchPadPress(page, "up")
    await waitForRollSettled(page)
    const end = await readPlayerTile(page)
    const steps =
      Math.abs(end.tileX - start.tileX) + Math.abs(end.tileZ - start.tileZ)
    expect(steps).toBe(1)
  })
})