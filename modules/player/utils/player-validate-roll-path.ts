import type {
  PlayerPosition,
  PlayerTilePosition,
} from "@modules/player/player.types"
import { playerComputeCubeRollTransform } from "@modules/player/utils/player-compute-cube-roll-transform"
import { playerValidateRollPathSwept } from "@modules/player/utils/player-validate-roll-path-swept"
import { voxelTileToWorldPosition, voxelWorldToTilePosition } from "@modules/voxel"
import { worldQueryTileTraversalEligible } from "@modules/world"
import type { WorldVoxelRollValidationContext } from "@modules/world"
import type { Quaternion, Vector3 } from "@workspace/three"

const HALF_PI = Math.PI / 2

export function playerValidateControlledRollPath({
  anchor,
  accumulatedQuaternion,
  halfSizeMeters,
  moveWorld,
  targetTile,
  world,
}: {
  anchor: PlayerPosition
  accumulatedQuaternion: Quaternion
  halfSizeMeters: number
  moveWorld: Vector3
  targetTile: PlayerTilePosition
  world: WorldVoxelRollValidationContext
}): boolean {
  if (!worldQueryTileTraversalEligible(world, targetTile)) {
    return false
  }

  if (
    !playerValidateRollPathSwept(
      world,
      anchor,
      accumulatedQuaternion,
      halfSizeMeters,
      moveWorld
    )
  ) {
    return false
  }

  const end = playerComputeCubeRollTransform({
    anchor,
    accumulatedQuaternion,
    halfSizeMeters,
    moveWorld,
    rollAngleRadians: HALF_PI,
  })

  const landedTile = voxelWorldToTilePosition({
    x: end.position.x,
    y: end.position.y,
    z: end.position.z,
  })

  const landedOk =
    landedTile.tileX === targetTile.tileX &&
    landedTile.tileZ === targetTile.tileZ &&
    Math.abs(end.position.y - voxelTileToWorldPosition(targetTile).y) < 0.06

  return landedOk
}