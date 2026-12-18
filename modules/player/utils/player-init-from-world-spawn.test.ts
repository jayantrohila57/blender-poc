import { usePlayerStore } from "@modules/player/stores/player-store"
import { playerInitFromWorldSpawn } from "@modules/player/utils/player-init-from-world-spawn"
import {
  worldCreateIsolatedGameSession,
  worldDisposeGameSessionForTests,
} from "@modules/world/utils/world-game-session"
import * as resting from "@modules/world/utils/world-derive-resting-world-position-for-tile"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { PLAYER_WORLD } from "@modules/player/player.constants"

describe("playerInitFromWorldSpawn", () => {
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

  it("initializes idle pose from resolved spawn tile", () => {
    const session = worldCreateIsolatedGameSession()
    const applied = playerInitFromWorldSpawn(session)
    expect(applied).toBe(true)

    const state = usePlayerStore.getState()
    expect(state.tilePosition).toEqual({ tileX: 0, tileZ: 0 })
    expect(state.movementState).toBe("idle")
    expect(state.position.y).toBe(0.5)
  })

  it("returns false when session has no resolved spawn", () => {
    const session = worldCreateIsolatedGameSession({ seedFloor: false })
    expect(playerInitFromWorldSpawn(session)).toBe(false)
  })

  it("uses nominal position when resolved tile is unsupported", () => {
    const session = worldCreateIsolatedGameSession()
    vi.spyOn(resting, "worldDeriveRestingWorldPositionForTile").mockReturnValue(
      {
        kind: "unsupported",
        nominalPosition: { x: 2.5, y: 0.5, z: 3.5 },
        supportTopYMeters: null,
      }
    )
    expect(playerInitFromWorldSpawn(session)).toBe(true)
    expect(usePlayerStore.getState().position).toEqual({
      x: 2.5,
      y: 0.5,
      z: 3.5,
    })
    vi.restoreAllMocks()
  })
})