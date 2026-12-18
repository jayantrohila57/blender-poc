import { beforeEach, describe, expect, it, vi } from "vitest"

// @vitest-environment node

describe("playerTouchPadShouldShow (production)", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_PLAYER_INPUT_E2E", "")
    vi.resetModules()
  })

  it("hides on narrow viewports without touch signals", async () => {
    const { playerTouchPadShouldShow } = await import(
      "@modules/player/utils/player-touch-pad-visibility"
    )
    expect(
      playerTouchPadShouldShow({
        activeInputDevice: null,
        hasCoarsePointer: false,
        hasTouchCapability: false,
        viewportBelowMaxWidth: true,
      })
    ).toBe(false)
  })
})