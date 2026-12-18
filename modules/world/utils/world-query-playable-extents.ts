import {
  type WorldOrientedCubePose,
  worldComputeOrientedCubeWorldAabb,
} from "@modules/world/utils/world-query-oriented-cube-math"
import { WORLD_LAYOUT } from "@modules/world/world.constants"

/** Oriented cube AABB stays inside the layout playfield (aligned with boundary colliders). */
export function worldQueryOrientedCubeInsidePlayableExtents(
  pose: WorldOrientedCubePose
): boolean {
  const bounds = worldComputeOrientedCubeWorldAabb(pose)
  const halfWidth = WORLD_LAYOUT.widthMeters / 2
  const halfDepth = WORLD_LAYOUT.depthMeters / 2
  const epsilon = 1e-6

  return (
    bounds.minX >= -halfWidth - epsilon &&
    bounds.maxX <= halfWidth + epsilon &&
    bounds.minZ >= -halfDepth - epsilon &&
    bounds.maxZ <= halfDepth + epsilon
  )
}
