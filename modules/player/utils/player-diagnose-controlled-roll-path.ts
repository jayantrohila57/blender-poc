import type {
  PlayerPosition,
  PlayerTilePosition,
} from "@modules/player/player.types"
import { playerComputeCubeRollTransform } from "@modules/player/utils/player-compute-cube-roll-transform"
import {
  playerRollPathValidationStatsBegin,
  playerRollPathValidationStatsEnd,
} from "@modules/player/utils/player-roll-path-validation-stats"
import type { PlayerRollValidationRejectReason } from "@modules/player/utils/player-roll-validation-diagnostics.types"
import { playerValidateRollPathSwept } from "@modules/player/utils/player-validate-roll-path-swept"
import {
  voxelTileToWorldPosition,
  voxelWorldToTilePosition,
} from "@modules/voxel"
import type { WorldVoxelRollValidationContext } from "@modules/world"
import { worldQueryTileTraversalEligible } from "@modules/world"
import type { Quaternion, Vector3 } from "@workspace/three"

const HALF_PI = Math.PI / 2

export type PlayerControlledRollPathDiagnosis = {
  accepted: boolean
  reason: PlayerRollValidationRejectReason | null
  stats: ReturnType<typeof playerRollPathValidationStatsEnd>
}

export function playerDiagnoseControlledRollPath({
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
}): PlayerControlledRollPathDiagnosis {
  playerRollPathValidationStatsBegin()

  if (!worldQueryTileTraversalEligible(world, targetTile)) {
    return {
      accepted: false,
      reason: "target-not-traversable",
      stats: playerRollPathValidationStatsEnd(),
    }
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
    return {
      accepted: false,
      reason: "path-blocked",
      stats: playerRollPathValidationStatsEnd(),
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

  if (!landedOk) {
    return {
      accepted: false,
      reason: "landing-mismatch",
      stats: playerRollPathValidationStatsEnd(),
    }
  }

  return {
    accepted: true,
    reason: null,
    stats: playerRollPathValidationStatsEnd(),
  }
}
