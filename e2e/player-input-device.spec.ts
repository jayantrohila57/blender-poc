import { expect, test } from "@playwright/test"
import {
  readPlayerTile,
  touchPadPress,
  waitForGameplayCanvas,
  waitForRollSettled,
} from "./player-test-utils"

test.describe("input device switching", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/")
    await waitForGameplayCanvas(page)
    await page.locator("#scene-game-canvas-root").click()
  })

  test("keyboard and touch both move the cube in one session", async ({
    page,
  }) => {
    const start = await readPlayerTile(page)
    await page.keyboard.press("KeyW")
    await waitForRollSettled(page)
    const mid = await readPlayerTile(page)
    expect(Math.abs(mid.tileZ - start.tileZ)).toBe(1)

    await touchPadPress(page, "up")
    await waitForRollSettled(page)
    const end = await readPlayerTile(page)
    expect(Math.abs(end.tileZ - mid.tileZ)).toBe(1)
  })
})