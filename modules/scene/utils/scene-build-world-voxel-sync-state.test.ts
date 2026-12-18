import {
  sceneBuildWorldVoxelSyncState,
  sceneEmptyWorldVoxelSyncState,
} from "@modules/scene/utils/scene-build-world-voxel-sync-state"
import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import { describe, expect, it } from "vitest"

describe("sceneBuildWorldVoxelSyncState", () => {
  it("exposes a stable empty sync state", () => {
    const empty = sceneEmptyWorldVoxelSyncState()
    expect(empty.revision).toBe(0)
    expect(empty.colliderCount).toBe(0)
    expect(empty.hasVoxelFloor).toBe(false)
  })

  it("derives render and physics fields from one snapshot revision", () => {
    const session = worldCreateIsolatedGameSession()
    const state = sceneBuildWorldVoxelSyncState(session)

    expect(state.revision).toBe(session.getRevision())
    expect(state.instanceCount).toBe(400)
    expect(state.colliderCount).toBe(400)
    expect(state.hasVoxelFloor).toBe(true)
    expect(state.drawCallCount).toBe(1)
  })
})
