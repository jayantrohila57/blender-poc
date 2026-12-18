import { VOXEL_UNIT } from "@modules/voxel"
import { voxelCellToWorldPosition } from "@modules/voxel/utils/voxel-cell-world-coordinates"
import { worldResolveBlockInstanceAppearance } from "@modules/world/utils/world-resolve-block-instance-appearance"
import { worldWriteInstanceMatrix } from "@modules/world/utils/world-write-instance-matrix"
import type {
  WorldVoxelCellSnapshot,
  WorldVoxelSnapshot,
} from "@modules/world/world-voxel.types"
import type {
  WorldVoxelInstanceBatch,
  WorldVoxelInstanceBuildResult,
} from "@modules/world/world-voxel-render.types"

type BatchAccumulator = {
  appearance: ReturnType<typeof worldResolveBlockInstanceAppearance>
  cells: WorldVoxelCellSnapshot[]
}

export function worldBuildVoxelInstanceBatches(
  snapshot: WorldVoxelSnapshot
): WorldVoxelInstanceBuildResult {
  if (snapshot.occupiedCells.length === 0) {
    return { batches: [], instanceCount: 0, drawCallCount: 0 }
  }

  const groups = new Map<string, BatchAccumulator>()

  for (const entry of snapshot.occupiedCells) {
    if (entry.blockId === "air") {
      continue
    }

    const appearance = worldResolveBlockInstanceAppearance(entry.blockId)
    const existing = groups.get(appearance.batchKey)
    if (existing) {
      existing.cells.push(entry)
    } else {
      groups.set(appearance.batchKey, {
        appearance,
        cells: [entry],
      })
    }
  }

  const batches: WorldVoxelInstanceBatch[] = []
  let instanceCount = 0
  const footprint = VOXEL_UNIT.cubeFootprintMeters

  for (const { appearance, cells } of groups.values()) {
    const count = cells.length
    const instanceMatrices = new Float32Array(count * 16)

    cells.forEach((entry, index) => {
      const world = voxelCellToWorldPosition(entry.cell)
      worldWriteInstanceMatrix(
        world.x,
        world.y,
        world.z,
        footprint,
        instanceMatrices,
        index
      )
    })

    batches.push({
      batchKey: appearance.batchKey,
      materialId: appearance.materialId,
      color: appearance.color,
      opacity: appearance.opacity,
      instanceCount: count,
      instanceMatrices,
    })
    instanceCount += count
  }

  batches.sort((left, right) => left.batchKey.localeCompare(right.batchKey))

  return {
    batches,
    instanceCount,
    drawCallCount: batches.length,
  }
}
