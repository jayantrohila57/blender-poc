import type {
  PlayerPosition,
  PlayerTilePosition,
} from "@modules/player/player.types"
import { PLAYER_PHYSICS } from "@modules/player/player-physics.constants"
import {
  playerComputeCubeCornerMinY,
  playerComputeCubeRollTransform,
} from "@modules/player/utils/player-compute-cube-roll-transform"
import {
  voxelTileToWorldPosition,
  voxelWorldToTilePosition,
} from "@modules/voxel"
import { WORLD_LAYOUT } from "@modules/world"
import type { Quaternion, Vector3 } from "@workspace/three"

const HALF_PI = Math.PI / 2
const PATH_ANGLES = [
  0,
  HALF_PI * 0.25,
  HALF_PI * 0.5,
  HALF_PI * 0.75,
  HALF_PI,
] as const
const GROUND_Y = 0
const playfieldHalfWidth = WORLD_LAYOUT.widthMeters / 2
const playfieldHalfDepth = WORLD_LAYOUT.depthMeters / 2

function cubeInsidePlayfieldHorizontalExtents(
  position: Vector3,
  halfSizeMeters: number
): boolean {
  return (
    position.x - halfSizeMeters >= -playfieldHalfWidth + 1e-6 &&
    position.x + halfSizeMeters <= playfieldHalfWidth - 1e-6 &&
    position.z - halfSizeMeters >= -playfieldHalfDepth + 1e-6 &&
    position.z + halfSizeMeters <= playfieldHalfDepth - 1e-6
  )
}

export function playerValidateControlledRollPath({
  anchor,
  accumulatedQuaternion,
  halfSizeMeters,
  moveWorld,
  targetTile,
}: {
  anchor: PlayerPosition
  accumulatedQuaternion: Quaternion
  halfSizeMeters: number
  moveWorld: Vector3
  targetTile: PlayerTilePosition
}): boolean {
  for (const rollAngleRadians of PATH_ANGLES) {
    const { position, quaternion } = playerComputeCubeRollTransform({
      anchor,
      accumulatedQuaternion,
      halfSizeMeters,
      moveWorld,
      rollAngleRadians,
    })

    const minY = playerComputeCubeCornerMinY(
      position,
      quaternion,
      halfSizeMeters
    )
    if (minY < GROUND_Y - PLAYER_PHYSICS.groundContactToleranceMeters) {
      return false
    }

    if (!cubeInsidePlayfieldHorizontalExtents(position, halfSizeMeters)) {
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

  return (
    landedTile.tileX === targetTile.tileX &&
    landedTile.tileZ === targetTile.tileZ &&
    Math.abs(end.position.y - voxelTileToWorldPosition(targetTile).y) < 0.06
  )
}
