import { playerEvaluateTileRestingValidity } from "@modules/player/utils/player-evaluate-tile-resting-validity"
import {
  worldCreateIsolatedGameSession,
  worldDisposeGameSessionForTests,
} from "@modules/world/utils/world-game-session"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import { afterEach, describe, expect, it } from "vitest"

describe("playerEvaluateTileRestingValidity", () => {
  afterEach(() => {
    worldDisposeGameSessionForTests()
  })

  it("reports supported on a seeded spawn tile", () => {
    const session = worldCreateIsolatedGameSession()
    const validity = playerEvaluateTileRestingValidity(
      { tileX: 0, tileZ: 0 },
      session
    )
    expect(validity.supported).toBe(true)
  })

  it("reports unsupported when floor is removed", () => {
    const session = worldCreateIsolatedGameSession()
    session.volume.removeBlock({ cellX: 0, cellY: WORLD_FLOOR_CELL_Y, cellZ: 0 })
    const validity = playerEvaluateTileRestingValidity(
      { tileX: 0, tileZ: 0 },
      session
    )
    expect(validity.supported).toBe(false)
    if (!validity.supported) {
      expect(validity.reasons).toContain("missing-support")
    }
  })
})