import { sceneSubscribeWorldVoxelSyncState } from "@modules/scene/utils/scene-subscribe-world-voxel-sync-state"
import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import { describe, expect, it, vi } from "vitest"

describe("sceneSubscribeWorldVoxelSyncState", () => {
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
})
