import { expect, test } from "@playwright/test"

/** Below `xl` (touch pad on) but above `md` (inspector rail not sheet-only). */
const touchPortrait = { width: 820, height: 1180 }
const touchLandscape = { width: 1180, height: 820 }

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
  await expect(page.getByTestId("player-touch-pad")).toBeVisible()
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

test.describe("touch directional pad", () => {
  test.use({ viewport: touchPortrait, hasTouch: true })

  test.beforeEach(async ({ page }) => {
    await page.goto("/")
    await expect(page.locator("canvas").first()).toBeAttached({
      timeout: 30_000,
    })
    await waitForGameplayReady(page)
    await waitForPlayerInspector(page)
  })

  test("rolls one tile on up press in portrait", async ({ page }) => {
    const start = await readTile(page)
    await page.getByTestId("player-touch-up").tap()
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
    await page.getByTestId("player-touch-up").click({ force: true })
    await page.waitForTimeout(500)
    const after = await readTile(page)
    expect(after.tileX).toBe(before.tileX)
    expect(after.tileZ).toBe(before.tileZ)
  })

  test("keyboard still rolls when touch pad is visible", async ({ page }) => {
    const start = await readTile(page)
    await page.keyboard.press("KeyW")
    await waitForRollSettled(page)
    const end = await readTile(page)
    const steps =
      Math.abs(end.tileX - start.tileX) + Math.abs(end.tileZ - start.tileZ)
    expect(steps).toBe(1)
  })

  test("touch pad and keyboard both move the cube in one session", async ({
    page,
  }) => {
    const start = await readTile(page)
    await page.getByTestId("player-touch-up").tap()
    await waitForRollSettled(page)
    const mid = await readTile(page)
    expect(Math.abs(mid.tileZ - start.tileZ)).toBe(1)

    await page.locator("#scene-game-canvas-root").click()
    await page.keyboard.press("ArrowRight")
    await waitForRollSettled(page)
    const end = await readTile(page)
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