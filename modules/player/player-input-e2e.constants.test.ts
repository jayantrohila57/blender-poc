import { PLAYER_INPUT_E2E_ENABLED } from "@modules/player/player-input-e2e.constants"
import { describe, expect, it } from "vitest"

describe("PLAYER_INPUT_E2E_ENABLED", () => {
  it("is enabled under the Vitest env flag", () => {
    expect(PLAYER_INPUT_E2E_ENABLED).toBe(true)
  })
})