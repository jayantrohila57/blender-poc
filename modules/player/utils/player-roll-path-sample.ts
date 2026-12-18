import {
  playerComputeCubeCornerMinY,
} from "@modules/player/utils/player-compute-cube-roll-transform"
import { worldQueryCubeHasSupportAtMinY } from "@modules/world/utils/world-query-support-under-cube"
import { worldQueryOrientedCubeIntersectsBlockingCollision } from "@modules/world/utils/world-query-oriented-cube-collision"
import type { WorldVoxelRollValidationContext } from "@modules/world"
import type { Quaternion, Vector3 } from "@workspace/three"

export function playerRollPathSampleAllowsPose(
  world: WorldVoxelRollValidationContext,
  halfSizeMeters: number,
  position: Vector3,
  quaternion: Quaternion
): boolean {
  const minY = playerComputeCubeCornerMinY(position, quaternion, halfSizeMeters)
  if (
    !worldQueryCubeHasSupportAtMinY(
      world,
      position,
      quaternion,
      halfSizeMeters,
      minY
    )
  ) {
    return false
  }
  if (
    worldQueryOrientedCubeIntersectsBlockingCollision(
      world,
      { position, quaternion, halfSizeMeters },
      minY
    )
  ) {
    return false
  }
  return true
}