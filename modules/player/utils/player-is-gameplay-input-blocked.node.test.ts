import {
  playerIsGameplayInputBlockedFromDocument,
  playerIsGameplayOverlayActive,
} from "@modules/player/utils/player-is-gameplay-input-blocked"
import { describe, expect, it } from "vitest"

// @vitest-environment node

describe("playerIsGameplayInputBlocked (no document)", () => {
  it("treats overlay and document gates as inactive", () => {
    expect(playerIsGameplayOverlayActive()).toBe(false)
    expect(playerIsGameplayInputBlockedFromDocument()).toBe(false)
  })
})