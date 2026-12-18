import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import { worldSnapshotHasVoxelFloor } from "@modules/world/utils/world-snapshot-has-voxel-floor"
import { describe, expect, it } from "vitest"

describe("worldSnapshotHasVoxelFloor", () => {
  it("is true when floor-layer cells are occupied", () => {
    const session = worldCreateIsolatedGameSession()
    expect(worldSnapshotHasVoxelFloor(session.createSnapshot())).toBe(true)
  })

  it("is false for an empty volume", () => {
    const session = worldCreateIsolatedGameSession({ seedFloor: false })
    expect(worldSnapshotHasVoxelFloor(session.createSnapshot())).toBe(false)
  })
})
