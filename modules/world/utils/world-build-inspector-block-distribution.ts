import type { VoxelBlockId } from "@modules/voxel"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

export type WorldInspectorBlockDistributionEntry = {
  blockId: VoxelBlockId
  count: number
}

export function worldBuildInspectorBlockDistribution(
  volume: WorldVoxelVolume
): WorldInspectorBlockDistributionEntry[] {
  return [...volume.getStoredBlockCounts().entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([blockId, count]) => ({ blockId, count }))
}
