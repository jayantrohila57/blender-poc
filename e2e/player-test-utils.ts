import { expect, type Page } from "@playwright/test"

export async function openSettingsPage(page: Page) {
  await page.getByRole("link", { name: "Settings" }).click()
  await expect(page).toHaveURL(/\/settings\/?$/)
  await expect(page.locator('[data-slot="shell-settings-page"]')).toBeVisible({
    timeout: 30_000,
  })
}

export async function openGamePage(page: Page) {
  await page.goto("/")
  await waitForGameplayCanvas(page)
}

export async function waitForGameplayCanvas(page: Page) {
  const root = page.locator("#scene-game-canvas-root")
  await expect(root).toBeAttached({ timeout: 30_000 })
  await expect(root).toHaveAttribute("data-test-player-ready", "true", {
    timeout: 30_000,
  })
  await expect(root).toHaveAttribute("data-test-voxel-mesh-ready", "true", {
    timeout: 30_000,
  })
  await expect
    .poll(
      async () => Number(await root.getAttribute("data-test-voxel-collider-count")),
      { timeout: 30_000 }
    )
    .toBeGreaterThanOrEqual(400)
  return root
}

export async function readPlayerTile(page: Page) {
  const root = await waitForGameplayCanvas(page)
  return {
    tileX: Number(await root.getAttribute("data-test-tile-x")),
    tileZ: Number(await root.getAttribute("data-test-tile-z")),
    movementState: await root.getAttribute("data-test-movement-state"),
  }
}

/** Touch pad press via the same adapter handlers as the on-screen pad (Playwright). */
export async function touchPadPress(
  page: Page,
  direction: "up" | "down" | "left" | "right"
) {
  await page.evaluate((cardinal) => {
    window.__PLAYER_TOUCH_E2E_PRESS__?.(cardinal)
  }, direction)
}

export async function waitForRollSettled(page: Page, timeoutMs = 12_000) {
  const start = await readPlayerTile(page)
  await expect
    .poll(
      async () => {
        const tile = await readPlayerTile(page)
        const steps =
          Math.abs(tile.tileX - start.tileX) + Math.abs(tile.tileZ - start.tileZ)
        if (steps >= 1) {
          return "moved"
        }
        if (tile.movementState !== "idle") {
          return tile.movementState
        }
        return "idle"
      },
      { timeout: timeoutMs }
    )
    .not.toBe("idle")
  await expect
    .poll(async () => (await readPlayerTile(page)).movementState, {
      timeout: timeoutMs,
    })
    .toBe("idle")
}