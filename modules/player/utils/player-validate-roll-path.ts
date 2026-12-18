import type {
  PlayerPosition,
  PlayerTilePosition,
} from "@modules/player/player.types"
import { playerComputeCubeRollTransform } from "@modules/player/utils/player-compute-cube-roll-transform"
import { playerRollPathSampleAllowsPose } from "@modules/player/utils/player-roll-path-sample"
import { voxelTileToWorldPosition, voxelWorldToTilePosition } from "@modules/voxel"
import { worldQueryTileTraversalEligible } from "@modules/world/utils/world-query-tile-traversal"
import { WORLD_PLAYER_ROLL_PHYSICS } from "@modules/world/world-player-roll.constants"
import type { WorldVoxelRollValidationContext } from "@modules/world/world-roll-validation.types"
import type { Quaternion, Vector3 } from "@workspace/three"

const HALF_PI = Math.PI / 2

function playerRollPathAngles(): number[] {
  const samples = WORLD_PLAYER_ROLL_PHYSICS.pathSampleCount
  const angles: number[] = []
  for (let index = 0; index <= samples; index += 1) {
    angles.push((HALF_PI * index) / samples)
  }
  return angles
}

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

  for (const rollAngleRadians of playerRollPathAngles()) {
    const { position, quaternion } = playerComputeCubeRollTransform({
      anchor,
      accumulatedQuaternion,
      halfSizeMeters,
      moveWorld,
      rollAngleRadians,
    })

    if (
      !playerRollPathSampleAllowsPose(
        world,
        halfSizeMeters,
        position,
        quaternion
      )
    ) {
      return false
    }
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