import type {
  PlayerPosition,
  PlayerTilePosition,
} from "@modules/player/player.types"
import { playerDiagnoseControlledRollPath } from "@modules/player/utils/player-diagnose-controlled-roll-path"
import type { WorldVoxelRollValidationContext } from "@modules/world"
import type { Quaternion, Vector3 } from "@workspace/three"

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
  return playerDiagnoseControlledRollPath({
    anchor,
    accumulatedQuaternion,
    halfSizeMeters,
    moveWorld,
    targetTile,
    world,
  }).accepted
}
