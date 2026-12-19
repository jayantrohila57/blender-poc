import type { VoxelTileCoord } from "@modules/voxel"
import { voxelChunkCoord } from "@modules/voxel"
import { worldTileToFloorCellCoord } from "@modules/world/utils/world-tile-floor-cell"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

export function worldUpdateChunkLoadWindow(
  session: WorldGameSession,
  center: VoxelTileCoord,
  radiusChunkSteps: number
): { loaded: number; total: number } {
  const { volume } = session
  const origin = voxelChunkCoord(worldTileToFloorCellCoord(center))
  const chunks = volume.getChunks()
  let loaded = 0
  for (const info of chunks) {
    const parts = info.key.split(",").map(Number)
    const cx = parts[0] ?? 0
    const cz = parts[2] ?? 0
    const shouldLoad =
      Math.abs(cx - origin.cellX) <= radiusChunkSteps &&
      Math.abs(cz - origin.cellZ) <= radiusChunkSteps
    if (info.loaded !== shouldLoad) volume.setChunkLoaded(info.key, shouldLoad)
    if (shouldLoad) loaded += 1
  }
  return { loaded, total: chunks.length }
}
