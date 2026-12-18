import { usePlayerStore } from "@modules/player/stores/player-store"
import { PLAYER_WORLD } from "@modules/player/player.constants"
import { sceneSubscribeWorldVoxelSyncState } from "@modules/scene/utils/scene-subscribe-world-voxel-sync-state"
import {
  worldAttachGameSession,
  worldCreateIsolatedGameSession,
  worldDisposeGameSessionForTests,
} from "@modules/world/utils/world-game-session"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import { afterEach, describe, expect, it, vi } from "vitest"

describe("sceneSubscribeWorldVoxelSyncState", () => {
  afterEach(() => {
    worldDisposeGameSessionForTests()
    usePlayerStore.setState({
      tilePosition: { ...PLAYER_WORLD.initialTile },
      position: { ...PLAYER_WORLD.initialPosition },
      orientationQuaternion: { x: 0, y: 0, z: 0, w: 1 },
      isRolling: false,
      speedMetersPerSecond: 0,
      movementState: "idle",
    })
  })

  it("updates render and collider counts together on revision changes", () => {
    const session = worldCreateIsolatedGameSession({ seedFloor: false })
    const listener = vi.fn()
    const unsubscribe = sceneSubscribeWorldVoxelSyncState(session, listener)

    expect(listener).toHaveBeenCalledTimes(1)

    session.volume.placeBlock({ cellX: 1, cellY: -1, cellZ: 0 }, "grass")
    expect(listener).toHaveBeenCalledTimes(2)
    const state = listener.mock.lastCall?.[0]
    expect(state.instanceCount).toBe(1)
    expect(state.colliderCount).toBe(1)
    expect(state.hasVoxelFloor).toBe(true)

    unsubscribe()
    session.volume.placeBlock({ cellX: 2, cellY: -1, cellZ: 0 }, "grass")
    expect(listener).toHaveBeenCalledTimes(2)
  })

  it("applies spawn recovery when voxel revision invalidates the current tile", () => {
    const session = worldAttachGameSession()
    usePlayerStore.setState({
      tilePosition: { tileX: 0, tileZ: 0 },
      movementState: "idle",
    })
    const listener = vi.fn()
    const unsubscribe = sceneSubscribeWorldVoxelSyncState(session, listener)
    expect(listener).toHaveBeenCalledTimes(1)

    session.volume.removeBlock({ cellX: 0, cellY: WORLD_FLOOR_CELL_Y, cellZ: 0 })
    expect(usePlayerStore.getState().tilePosition).not.toEqual({
      tileX: 0,
      tileZ: 0,
    })

    unsubscribe()
  })
})
