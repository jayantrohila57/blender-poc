import { describe, expect, it } from "vitest"

// @vitest-environment node

describe("playerInputPreferences (node)", () => {
  it("skips storage io without a window", async () => {
    const {
      playerInputPreferencesGetSnapshot,
      playerInputPreferencesLoadFromStorage,
      playerInputPreferencesReplaceTouchPad,
      playerInputPreferencesResetStateForTests,
    } = await import("@modules/player/utils/player-input-preferences")
    const { PLAYER_TOUCH_PAD_DEFAULT_PREFERENCES } = await import(
      "@modules/player/player-input-preferences.constants"
    )

    playerInputPreferencesResetStateForTests()
    playerInputPreferencesLoadFromStorage()
    playerInputPreferencesReplaceTouchPad({
      ...PLAYER_TOUCH_PAD_DEFAULT_PREFERENCES,
      visibility: "always",
    })
    expect(playerInputPreferencesGetSnapshot().touchPad.visibility).toBe("always")
  })
})