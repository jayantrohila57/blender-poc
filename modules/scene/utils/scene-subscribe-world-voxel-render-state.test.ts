import { sceneSubscribeWorldVoxelRenderState } from "@modules/scene/utils/scene-subscribe-world-voxel-render-state"
import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import { describe, expect, it, vi } from "vitest"

describe("sceneSubscribeWorldVoxelRenderState", () => {
  it("publishes an initial state and updates on revision changes", () => {
    const session = worldCreateIsolatedGameSession({ seedFloor: false })
    const listener = vi.fn()
    const unsubscribe = sceneSubscribeWorldVoxelRenderState(session, listener)

    expect(listener).toHaveBeenCalledTimes(1)
    expect(listener.mock.lastCall?.[0].instanceCount).toBe(0)

    session.volume.placeBlock({ cellX: 2, cellY: -1, cellZ: 0 }, "grass")
    expect(listener).toHaveBeenCalledTimes(2)
    expect(listener.mock.lastCall?.[0].instanceCount).toBe(1)

    session.volume.placeBlock({ cellX: 2, cellY: -1, cellZ: 0 }, "grass")
    expect(listener).toHaveBeenCalledTimes(2)

    unsubscribe()
    session.volume.placeBlock({ cellX: 3, cellY: -1, cellZ: 0 }, "grass")
    expect(listener).toHaveBeenCalledTimes(2)
  })
})
