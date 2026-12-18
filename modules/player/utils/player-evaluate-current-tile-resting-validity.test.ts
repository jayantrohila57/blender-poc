import { usePlayerStore } from "@modules/player/stores/player-store"
import { PLAYER_WORLD } from "@modules/player/player.constants"
import {
  playerEvaluateCurrentTileRestingValidity,
  playerEvaluateTileRestingValidity,
} from "@modules/player/utils/player-evaluate-tile-resting-validity"
import {
  worldCreateIsolatedGameSession,
  worldDisposeGameSessionForTests,
} from "@modules/world/utils/world-game-session"
import { afterEach, beforeEach, describe, expect, it } from "vitest"

describe("playerEvaluateCurrentTileRestingValidity", () => {
  beforeEach(() => {
    usePlayerStore.setState({
      tilePosition: { ...PLAYER_WORLD.initialTile },
      position: { ...PLAYER_WORLD.initialPosition },
      orientationQuaternion: { x: 0, y: 0, z: 0, w: 1 },
      isRolling: false,
      speedMetersPerSecond: 0,
      movementState: "idle",
    })
  })

  afterEach(() => {
    worldDisposeGameSessionForTests()
  })

  it("returns null without a session", () => {
    expect(playerEvaluateCurrentTileRestingValidity(null)).toBeNull()
  })

  it("evaluates the store tile against the provided session", () => {
    const session = worldCreateIsolatedGameSession()
    expect(playerEvaluateCurrentTileRestingValidity(session)?.supported).toBe(
      true
    )
    expect(
      playerEvaluateTileRestingValidity({ tileX: 0, tileZ: 0 }, session)
        .supported
    ).toBe(true)
  })
})