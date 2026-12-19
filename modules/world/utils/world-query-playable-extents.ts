import { VOXEL_UNIT } from "@modules/voxel"
import { worldGetPlayableTileBounds } from "@modules/world/utils/world-derive-playable-tile-bounds"
import {
  type WorldOrientedCubePose,
  worldComputeOrientedCubeWorldAabb,
} from "@modules/world/utils/world-query-oriented-cube-math"

/** Oriented cube AABB stays inside the layout playfield (aligned with boundary colliders). */
export function worldQueryOrientedCubeInsidePlayableExtents(
  pose: WorldOrientedCubePose
): boolean {
  const bounds = worldComputeOrientedCubeWorldAabb(pose)
  const tiles = worldGetPlayableTileBounds()
  const size = VOXEL_UNIT.tileSizeMeters
  const epsilon = 1e-6

  return (
    bounds.minX >= tiles.minTileX * size - epsilon &&
    bounds.maxX <= (tiles.maxTileX + 1) * size + epsilon &&
    bounds.minZ >= tiles.minTileZ * size - epsilon &&
    bounds.maxZ <= (tiles.maxTileZ + 1) * size + epsilon
  )
}
