import { expect, test } from "@playwright/test"

test.describe("home shell and canvas", () => {
  test("loads the game page and exposes the viewport canvas host", async ({
    page,
  }) => {
    await page.goto("/")

    await expect(page.locator("main")).toBeVisible({ timeout: 30_000 })

    // R3F canvas mounts client-side inside the shell inset (no GPU assertions in CI).
    await expect(page.locator("canvas").first()).toBeAttached({
      timeout: 30_000,
    })

    const canvasRoot = page.locator("#scene-game-canvas-root")
    await expect(canvasRoot).toHaveAttribute("data-test-voxel-mesh-ready", "true", {
      timeout: 30_000,
    })
    await expect(canvasRoot).toHaveAttribute(
      "data-test-voxel-instance-count",
      "400"
    )
    await expect(canvasRoot).toHaveAttribute("data-test-voxel-draw-calls", "1")
    await expect(canvasRoot).toHaveAttribute(
      "data-test-voxel-collider-count",
      "400"
    )
  })
})