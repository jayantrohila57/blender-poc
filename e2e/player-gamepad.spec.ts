import { expect, test } from "@playwright/test"
import {
  readPlayerTile,
  waitForGameplayCanvas,
  waitForRollSettled,
} from "./player-test-utils"

type GamepadButtonReading = { pressed: boolean; value: number }

type GamepadTestSnapshot = {
  axes: number[]
  buttons: GamepadButtonReading[]
  connected: boolean
  id: string
  index: number
  mapping: string
}

const DPAD_UP = 12
const DPAD_RIGHT = 15

function gamepadSnapshot(
  buttonIndex: number,
  pressed: boolean
): GamepadTestSnapshot {
  const buttons = Array.from({ length: 17 }, () => ({
    pressed: false,
    value: 0,
  }))
  buttons[buttonIndex] = { pressed, value: pressed ? 1 : 0 }
  return {
    axes: [0, 0],
    buttons,
    connected: true,
    id: "e2e-gamepad",
    index: 0,
    mapping: "standard",
  }
}

async function setInjectedGamepad(
  page: import("@playwright/test").Page,
  snapshot: GamepadTestSnapshot | null
) {
  await page.evaluate((value) => {
    window.__PLAYER_GAMEPAD_TEST_SNAPSHOT__ = value
  }, snapshot)
}

async function waitForGameplayReady(page: import("@playwright/test").Page) {
  await waitForGameplayCanvas(page)
  await page.locator("#scene-game-canvas-root").click()
}

async function pulseGamepadDirection(
  page: import("@playwright/test").Page,
  buttonIndex: number
) {
  await setInjectedGamepad(page, gamepadSnapshot(buttonIndex, true))
  await waitForRollSettled(page)
  await setInjectedGamepad(page, gamepadSnapshot(buttonIndex, false))
}

test.describe("gamepad directional input", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/")
    await expect(page.locator("canvas").first()).toBeAttached({
      timeout: 30_000,
    })
    await waitForGameplayReady(page)
    await setInjectedGamepad(page, null)
  })

  test.afterEach(async ({ page }) => {
    await setInjectedGamepad(page, null)
  })

  test("rolls one tile on d-pad up activation", async ({ page }) => {
    const start = await readPlayerTile(page)
    await pulseGamepadDirection(page, DPAD_UP)
    const end = await readPlayerTile(page)
    const steps =
      Math.abs(end.tileX - start.tileX) + Math.abs(end.tileZ - start.tileZ)
    expect(steps).toBe(1)
  })

  test("does not repeat while d-pad direction stays held", async ({ page }) => {
    const start = await readPlayerTile(page)
    await setInjectedGamepad(page, gamepadSnapshot(DPAD_UP, true))
    await waitForRollSettled(page)
    await page.waitForTimeout(800)
    const mid = await readPlayerTile(page)
    const firstSteps =
      Math.abs(mid.tileX - start.tileX) + Math.abs(mid.tileZ - start.tileZ)
    expect(firstSteps).toBe(1)
    await page.waitForTimeout(800)
    const still = await readPlayerTile(page)
    expect(still.tileX).toBe(mid.tileX)
    expect(still.tileZ).toBe(mid.tileZ)
    await setInjectedGamepad(page, gamepadSnapshot(DPAD_UP, false))
  })

  test("does not roll while settings dialog is open", async ({ page }) => {
    await page.getByRole("button", { name: "Open settings" }).click()
    await expect(page.locator('[data-slot="dialog-popup"]')).toBeVisible()
    const before = await readPlayerTile(page)
    await setInjectedGamepad(page, gamepadSnapshot(DPAD_UP, true))
    await page.waitForTimeout(600)
    const after = await readPlayerTile(page)
    expect(after.tileX).toBe(before.tileX)
    expect(after.tileZ).toBe(before.tileZ)
    await setInjectedGamepad(page, null)
  })

  test("gamepad and keyboard both move after separate activations", async ({
    page,
  }) => {
    const start = await readPlayerTile(page)
    await pulseGamepadDirection(page, DPAD_UP)
    const mid = await readPlayerTile(page)
    expect(Math.abs(mid.tileZ - start.tileZ)).toBe(1)

    await page.keyboard.press("ArrowRight")
    await waitForRollSettled(page)
    const end = await readPlayerTile(page)
    expect(end.tileX - mid.tileX).toBe(1)
  })

  test("left stick cardinal rolls once when injected via axes", async ({
    page,
  }) => {
    const start = await readPlayerTile(page)
    await setInjectedGamepad(page, {
      ...gamepadSnapshot(DPAD_UP, false),
      axes: [0.95, 0],
    })
    await waitForRollSettled(page)
    const end = await readPlayerTile(page)
    expect(end.tileX - start.tileX).toBe(1)
    await setInjectedGamepad(page, {
      ...gamepadSnapshot(DPAD_UP, false),
      axes: [0, 0],
    })
  })

  test("window blur clears engaged gamepad without blocking later keyboard", async ({
    page,
  }) => {
    await setInjectedGamepad(page, gamepadSnapshot(DPAD_RIGHT, true))
    await page.evaluate(() => {
      window.dispatchEvent(new Event("blur"))
    })
    await setInjectedGamepad(page, null)
    await expect
      .poll(async () => (await readPlayerTile(page)).movementState)
      .toBe("idle")
    const start = await readPlayerTile(page)
    await page.keyboard.press("KeyW")
    await waitForRollSettled(page)
    const end = await readPlayerTile(page)
    const steps =
      Math.abs(end.tileX - start.tileX) + Math.abs(end.tileZ - start.tileZ)
    expect(steps).toBe(1)
  })
})