import { VOXEL_UNIT } from "@modules/voxel"
import type { WorldVoxelVolume } from "@modules/world"
import type { ShowcaseSceneBounds } from "../contracts/showcase.types"

export function showcaseComputeSceneBounds(
  volume: WorldVoxelVolume
): ShowcaseSceneBounds | null {
  let minCellX = Number.POSITIVE_INFINITY
  let minCellY = Number.POSITIVE_INFINITY
  let minCellZ = Number.POSITIVE_INFINITY
  let maxCellX = Number.NEGATIVE_INFINITY
  let maxCellY = Number.NEGATIVE_INFINITY
  let maxCellZ = Number.NEGATIVE_INFINITY
  let count = 0

  volume.forEachOccupiedCell((cell) => {
    count++
    minCellX = Math.min(minCellX, cell.cellX)
    minCellY = Math.min(minCellY, cell.cellY)
    minCellZ = Math.min(minCellZ, cell.cellZ)
    maxCellX = Math.max(maxCellX, cell.cellX)
    maxCellY = Math.max(maxCellY, cell.cellY)
    maxCellZ = Math.max(maxCellZ, cell.cellZ)
  })

  if (count === 0) return null

  const spanX = maxCellX - minCellX + 1
  const spanY = maxCellY - minCellY + 1
  const spanZ = maxCellZ - minCellZ + 1
  const centerX = (minCellX + maxCellX + 1) * 0.5 * VOXEL_UNIT.tileSizeMeters
  const centerY = (minCellY + maxCellY + 1) * 0.5 * VOXEL_UNIT.tileSizeMeters
  const centerZ = (minCellZ + maxCellZ + 1) * 0.5 * VOXEL_UNIT.tileSizeMeters

  return {
    minCellX,
    minCellY,
    minCellZ,
    maxCellX,
    maxCellY,
    maxCellZ,
    centerX,
    centerY,
    centerZ,
    spanX,
    spanY,
    spanZ,
  }
}
