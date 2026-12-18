import { voxelCellToWorldPosition } from "@modules/voxel"
import { worldBuildVoxelInstanceBatches } from "@modules/world/utils/world-build-voxel-instance-batches"
import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import { describe, expect, it } from "vitest"

describe("worldBuildVoxelInstanceBatches", () => {
  it("skips air entries defensively", () => {
    const result = worldBuildVoxelInstanceBatches({
      revision: 1,
      occupiedCells: [
        { cell: { cellX: 0, cellY: -1, cellZ: 0 }, blockId: "air" },
        { cell: { cellX: 1, cellY: -1, cellZ: 0 }, blockId: "grass" },
      ],
    })
    expect(result.instanceCount).toBe(1)
  })

  it("returns empty batches for an empty snapshot", () => {
    const session = worldCreateIsolatedGameSession({ seedFloor: false })
    const result = worldBuildVoxelInstanceBatches(session.createSnapshot())
    expect(result).toEqual({
      batches: [],
      instanceCount: 0,
      drawCallCount: 0,
    })
  })

  it("builds one grass batch for the seeded 20×20 floor", () => {
    const session = worldCreateIsolatedGameSession()
    const snapshot = session.createSnapshot()
    const result = worldBuildVoxelInstanceBatches(snapshot)

    expect(result.instanceCount).toBe(400)
    expect(result.drawCallCount).toBe(1)
    expect(result.batches).toHaveLength(1)

    const batch = result.batches[0]
    expect(batch).toBeDefined()
    if (!batch) {
      return
    }
    expect(batch.materialId).toBe("voxel-grass")
    expect(batch.color).toBe("#6d7f5a")
    expect(batch.instanceCount).toBe(400)
    expect(batch.instanceMatrices).toHaveLength(400 * 16)

    const cornerWorld = voxelCellToWorldPosition({
      cellX: -10,
      cellY: WORLD_FLOOR_CELL_Y,
      cellZ: 9,
    })
    let foundCorner = false
    for (let index = 0; index < batch.instanceCount; index += 1) {
      const offset = index * 16
      const x = batch.instanceMatrices[offset + 12] ?? Number.NaN
      const y = batch.instanceMatrices[offset + 13] ?? Number.NaN
      const z = batch.instanceMatrices[offset + 14] ?? Number.NaN
      if (
        Math.abs(x - cornerWorld.x) < 1e-5 &&
        Math.abs(y - cornerWorld.y) < 1e-5 &&
        Math.abs(z - cornerWorld.z) < 1e-5
      ) {
        foundCorner = true
        break
      }
    }
    expect(foundCorner).toBe(true)
  })

  it("reflects placement, replacement, and removal", () => {
    const session = worldCreateIsolatedGameSession({ seedFloor: false })
    const volume = session.volume
    volume.placeBlock({ cellX: 0, cellY: -1, cellZ: 0 }, "grass")
    volume.placeBlock({ cellX: 1, cellY: -1, cellZ: 0 }, "stone")

    let result = worldBuildVoxelInstanceBatches(volume.createSnapshot())
    expect(result.instanceCount).toBe(2)
    expect(result.drawCallCount).toBe(2)

    volume.replaceBlock({ cellX: 1, cellY: -1, cellZ: 0 }, "grass")
    result = worldBuildVoxelInstanceBatches(volume.createSnapshot())
    expect(result.instanceCount).toBe(2)
    expect(result.drawCallCount).toBe(1)

    volume.removeBlock({ cellX: 0, cellY: -1, cellZ: 0 })
    result = worldBuildVoxelInstanceBatches(volume.createSnapshot())
    expect(result.instanceCount).toBe(1)
  })
})
