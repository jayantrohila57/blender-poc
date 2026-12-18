import type { VoxelBlockId } from "@modules/voxel"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

export type WorldInspectorBlockDistributionEntry = {
  blockId: VoxelBlockId
  count: number
}

export function worldBuildInspectorBlockDistribution(
  volume: WorldVoxelVolume
): WorldInspectorBlockDistributionEntry[] {
  const counts = new Map<VoxelBlockId, number>()

  volume.forEachOccupiedCell((_cell, blockId) => {
    counts.set(blockId, (counts.get(blockId) ?? 0) + 1)
  })

  return [...counts.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([blockId, count]) => ({ blockId, count }))
}
