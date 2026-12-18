import { usePlayerStore } from "@modules/player/stores/player-store"
import { playerApplySpawnRecovery } from "@modules/player/utils/player-apply-spawn-recovery"
import { playerResetSpawnRecoveryDiagnosticsForTests } from "@modules/player/utils/player-spawn-recovery-diagnostics"
import {
  worldAttachGameSession,
  worldCreateIsolatedGameSession,
  worldDisposeGameSessionForTests,
} from "@modules/world/utils/world-game-session"
import * as resting from "@modules/world/utils/world-derive-resting-world-position-for-tile"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { PLAYER_WORLD } from "@modules/player/player.constants"

describe("playerApplySpawnRecovery", () => {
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
    playerResetSpawnRecoveryDiagnosticsForTests()
  })

  it("teleports to refreshed spawn when the current tile loses support", () => {
    const session = worldAttachGameSession()
    usePlayerStore.setState({
      tilePosition: { tileX: 0, tileZ: 0 },
      position: { x: 0, y: 0.5, z: 0 },
      movementState: "idle",
    })

    session.volume.removeBlock({ cellX: 0, cellY: WORLD_FLOOR_CELL_Y, cellZ: 0 })
    const result = playerApplySpawnRecovery(session)

    expect(result.applied).toBe(true)
    expect(result.status).toBe("applied")
    expect(usePlayerStore.getState().movementState).toBe("idle")
    expect(usePlayerStore.getState().tilePosition).not.toEqual({
      tileX: 0,
      tileZ: 0,
    })
  })

  it("skips recovery while rolling", () => {
    const session = worldCreateIsolatedGameSession()
    usePlayerStore.setState({ movementState: "rolling" })
    const result = playerApplySpawnRecovery(session)
    expect(result).toEqual({ applied: false, status: "skipped-active-roll" })
  })

  it("skips recovery while settling", () => {
    const session = worldCreateIsolatedGameSession()
    usePlayerStore.setState({ movementState: "settling" })
    expect(playerApplySpawnRecovery(session)).toEqual({
      applied: false,
      status: "skipped-active-roll",
    })
  })

  it("uses nominal pose when refreshed spawn tile is unsupported", () => {
    const session = worldAttachGameSession()
    session.volume.removeBlock({ cellX: 0, cellY: -1, cellZ: 0 })
    vi.spyOn(resting, "worldDeriveRestingWorldPositionForTile").mockReturnValue(
      {
        kind: "unsupported",
        nominalPosition: { x: 4.5, y: 0.5, z: -2.5 },
        supportTopYMeters: null,
      }
    )

    const result = playerApplySpawnRecovery(session)
    expect(result.status).toBe("applied")
    expect(usePlayerStore.getState().position).toEqual({
      x: 4.5,
      y: 0.5,
      z: -2.5,
    })
    vi.restoreAllMocks()
  })

  it("records no-valid-tile when recovery cannot resolve a spawn", () => {
    const session = worldCreateIsolatedGameSession({ seedFloor: false })
    usePlayerStore.setState({
      tilePosition: { tileX: 0, tileZ: 0 },
      movementState: "idle",
    })

    const result = playerApplySpawnRecovery(session)
    expect(result).toEqual({
      applied: true,
      status: "no-valid-tile",
      tile: null,
    })
  })

  it("is unchanged when the current tile remains valid", () => {
    const session = worldCreateIsolatedGameSession()
    usePlayerStore.setState({
      tilePosition: { tileX: 0, tileZ: 0 },
      movementState: "idle",
    })
    expect(playerApplySpawnRecovery(session)).toEqual({
      applied: false,
      status: "unchanged",
    })
  })
})