import { beforeEach, describe, expect, it, vi } from "vitest"

// @vitest-environment node

describe("playerTouchPadShouldShow (production)", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_PLAYER_INPUT_E2E", "")
    vi.resetModules()
  })

  it("shows on narrow viewports when auto mode prefers touch", async () => {
    const { playerTouchPadShouldShow } = await import(
      "@modules/player/utils/player-touch-pad-visibility"
    )
    expect(
      playerTouchPadShouldShow({
        activeInputDevice: null,
        hasAnyCoarsePointer: false,
        hasCoarsePointer: true,
        hasTouchCapability: false,
        touchPadVisibility: "auto",
        viewportBelowMaxWidth: true,
      })
    ).toBe(true)
  })

  it("hides on narrow viewports without touch signals", async () => {
    const { playerTouchPadShouldShow } = await import(
      "@modules/player/utils/player-touch-pad-visibility"
    )
    expect(
      playerTouchPadShouldShow({
        activeInputDevice: null,
        hasAnyCoarsePointer: false,
        hasCoarsePointer: false,
        hasTouchCapability: false,
        touchPadVisibility: "auto",
        viewportBelowMaxWidth: true,
      })
    ).toBe(false)
  })

  it("does not show coarse-primary-only layouts on wide viewports", async () => {
    const { playerTouchPadShouldShow } = await import(
      "@modules/player/utils/player-touch-pad-visibility"
    )
    expect(
      playerTouchPadShouldShow({
        activeInputDevice: null,
        hasAnyCoarsePointer: false,
        hasCoarsePointer: true,
        hasTouchCapability: false,
        touchPadVisibility: "auto",
        viewportBelowMaxWidth: false,
      })
    ).toBe(false)
  })

  it("hides when auto mode sees no touch preference signals", async () => {
    const { playerTouchPadShouldShow } = await import(
      "@modules/player/utils/player-touch-pad-visibility"
    )
    expect(
      playerTouchPadShouldShow({
        activeInputDevice: null,
        hasAnyCoarsePointer: false,
        hasCoarsePointer: false,
        hasTouchCapability: false,
        touchPadVisibility: "auto",
        viewportBelowMaxWidth: true,
      })
    ).toBe(false)
  })

  it("honours always mode and large touchscreens when e2e is off", async () => {
    const { playerTouchPadShouldShow } = await import(
      "@modules/player/utils/player-touch-pad-visibility"
    )
    expect(
      playerTouchPadShouldShow({
        activeInputDevice: null,
        hasAnyCoarsePointer: true,
        hasCoarsePointer: false,
        hasTouchCapability: true,
        touchPadVisibility: "auto",
        viewportBelowMaxWidth: false,
      })
    ).toBe(true)
    expect(
      playerTouchPadShouldShow({
        activeInputDevice: null,
        hasAnyCoarsePointer: false,
        hasCoarsePointer: false,
        hasTouchCapability: false,
        touchPadVisibility: "always",
        viewportBelowMaxWidth: false,
      })
    ).toBe(true)
  })
})