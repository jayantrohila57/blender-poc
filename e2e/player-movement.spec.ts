import { expect, test } from "@playwright/test"

async function waitForPlayerInspector(page: import("@playwright/test").Page) {
  const inspector = page.getByTestId("player-inspector")
  await expect(inspector).toBeVisible({ timeout: 30_000 })
  return inspector
}

async function readTile(page: import("@playwright/test").Page) {
  const inspector = await waitForPlayerInspector(page)
  return {
    tileX: Number(await inspector.getAttribute("data-test-tile-x")),
    tileZ: Number(await inspector.getAttribute("data-test-tile-z")),
    movementState: await inspector.getAttribute("data-test-movement-state"),
  }
}

async function waitForGameplayReady(page: import("@playwright/test").Page) {
  await expect(page.locator('[data-test-player-ready="true"]')).toBeAttached({
    timeout: 30_000,
  })
  await page.locator("#scene-game-canvas-root").click()
}

async function waitForRollSettled(
  page: import("@playwright/test").Page,
  timeoutMs = 12_000
) {
  await expect
    .poll(async () => (await readTile(page)).movementState, { timeout: timeoutMs })
    .toMatch(/rolling|settling/)
  await expect
    .poll(async () => (await readTile(page)).movementState, { timeout: timeoutMs })
    .toBe("idle")
}

test.describe("keyboard rolling", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/")
    await expect(page.locator("canvas").first()).toBeAttached({
      timeout: 30_000,
    })
    await waitForPlayerInspector(page)
    await waitForGameplayReady(page)
  })

  test("rolls one tile on W and returns to idle", async ({ page }) => {
    const start = await readTile(page)
    await page.keyboard.press("KeyW")
    await waitForRollSettled(page)
    const end = await readTile(page)
    const deltaX = Math.abs(end.tileX - start.tileX)
    const deltaZ = Math.abs(end.tileZ - start.tileZ)
    expect(deltaX + deltaZ).toBe(1)
  })

  test("rapid direction changes keep a single rook step per idle window", async ({
    page,
  }) => {
    const start = await readTile(page)
    // Synchronous keydowns (same tick) mirror latest-input-wins without a second idle roll.
    await page.evaluate(() => {
      window.dispatchEvent(
        new KeyboardEvent("keydown", { code: "ArrowUp", bubbles: true })
      )
      window.dispatchEvent(
        new KeyboardEvent("keydown", { code: "ArrowRight", bubbles: true })
      )
    })
    await waitForRollSettled(page)
    const end = await readTile(page)
    const steps =
      Math.abs(end.tileX - start.tileX) + Math.abs(end.tileZ - start.tileZ)
    expect(steps).toBe(1)
  })

  test("does not roll while settings dialog is open", async ({ page }) => {
    await page.getByRole("button", { name: "Open settings" }).click()
    await expect(page.locator('[data-slot="dialog-popup"]')).toBeVisible()
    const before = await readTile(page)
    await page.keyboard.press("ArrowUp")
    await page.waitForTimeout(500)
    const after = await readTile(page)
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
    await page.getByRole("button", { name: "Open settings" }).click()
    await page.getByRole("button", { name: "Dark" }).click()
    await page.keyboard.press("Escape")
    await expect(page.locator("canvas").first()).toBeAttached()
    await waitForPlayerInspector(page)
    await waitForGameplayReady(page)
  })
})