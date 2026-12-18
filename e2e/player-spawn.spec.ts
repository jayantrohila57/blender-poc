import { expect, test } from "@playwright/test"
import { readPlayerTile, waitForGameplayCanvas } from "./player-test-utils"

test.describe("world spawn and recovery", () => {
  test("spawns on the default flat-world tile", async ({ page }) => {
    await page.goto("/")
    await waitForGameplayCanvas(page)

    const spawn = await page.evaluate(
      () => window.__PLAYER_E2E__?.getSpawnState()
    )
    expect(spawn?.resolvedTile).toEqual({ tileX: 0, tileZ: 0 })
    expect(spawn?.usedFallback).toBe(false)

    const player = await readPlayerTile(page)
    expect(player.tileX).toBe(0)
    expect(player.tileZ).toBe(0)
    expect(player.movementState).toBe("idle")
  })

  test("recovers when the resting tile becomes obstructed", async ({ page }) => {
    await page.goto("/")
    await waitForGameplayCanvas(page)
    await page.locator("#scene-game-canvas-root").click()

    const start = await readPlayerTile(page)
    expect(start.tileX).toBe(0)
    expect(start.tileZ).toBe(0)

    await page.evaluate(() => {
      window.__PLAYER_E2E__?.placeBlock(
        { cellX: 0, cellY: 0, cellZ: 0 },
        "stone"
      )
    })

    await expect
      .poll(async () => {
        const tile = await page.evaluate(
          () => window.__PLAYER_E2E__?.getTilePosition()
        )
        return tile ? `${tile.tileX},${tile.tileZ}` : "missing"
      })
      .not.toBe("0,0")

    const onCanvas = await readPlayerTile(page)
    expect(onCanvas.movementState).toBe("idle")
  })
})