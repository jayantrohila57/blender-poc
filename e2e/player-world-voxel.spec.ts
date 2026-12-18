import { playerIsometricCardinalToTileDelta } from "../modules/player/utils/player-isometric-cardinal-to-tile-delta"
import { expect, test } from "@playwright/test"
import { readPlayerTile, waitForGameplayCanvas } from "./player-test-utils"

test.describe("voxel roll blocking", () => {
  test("does not move when a solid block occupies the destination body cell", async ({
    page,
  }) => {
    await page.goto("/")
    await waitForGameplayCanvas(page)
    await page.locator("#scene-game-canvas-root").click()

    const start = await readPlayerTile(page)
    const delta = playerIsometricCardinalToTileDelta("right")

    await page.evaluate(
      ({ cellX, cellZ }) => {
        window.__WORLD_E2E__?.placeBlock({ cellX, cellY: 0, cellZ }, "stone")
      },
      { cellX: start.tileX + delta.tileX, cellZ: start.tileZ + delta.tileZ }
    )

    await page.keyboard.press("KeyD")
    await page.waitForTimeout(1200)

    const end = await readPlayerTile(page)
    expect(end.tileX).toBe(start.tileX)
    expect(end.tileZ).toBe(start.tileZ)
  })
})