import { sceneBuildWorldVoxelRenderState } from "@modules/scene/utils/scene-build-world-voxel-render-state"
import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import { describe, expect, it } from "vitest"

describe("sceneBuildWorldVoxelRenderState", () => {
  it("matches the session revision and instance totals", () => {
    const session = worldCreateIsolatedGameSession()
    const state = sceneBuildWorldVoxelRenderState(session)

    expect(state.revision).toBe(session.getRevision())
    expect(state.instanceCount).toBe(400)
    expect(state.drawCallCount).toBe(1)
    expect(state.batches).toHaveLength(1)
  })
})
