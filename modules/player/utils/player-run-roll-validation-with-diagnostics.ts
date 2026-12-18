import type {
  PlayerPosition,
  PlayerTilePosition,
} from "@modules/player/player.types"
import { playerDiagnoseControlledRollPath } from "@modules/player/utils/player-diagnose-controlled-roll-path"
import { playerRecordRollValidationDiagnostic } from "@modules/player/utils/player-roll-validation-diagnostics"
import type { WorldVoxelRollValidationContext } from "@modules/world"
import type { Quaternion, Vector3 } from "@workspace/three"

export function playerRunControlledRollPathValidation({
  anchor,
  accumulatedQuaternion,
  halfSizeMeters,
  moveWorld,
  startTile,
  targetTile,
  world,
}: {
  anchor: PlayerPosition
  accumulatedQuaternion: Quaternion
  halfSizeMeters: number
  moveWorld: Vector3
  startTile: PlayerTilePosition
  targetTile: PlayerTilePosition
  world: WorldVoxelRollValidationContext
}): boolean {
  const startedAt = performance.now()
  const diagnosis = playerDiagnoseControlledRollPath({
    anchor,
    accumulatedQuaternion,
    halfSizeMeters,
    moveWorld,
    targetTile,
    world,
  })
  playerRecordRollValidationDiagnostic({
    accepted: diagnosis.accepted,
    reason: diagnosis.reason,
    worldRevision: world.revision,
    durationMs: performance.now() - startedAt,
    startTile,
    targetTile,
    stats: diagnosis.stats,
  })
  return diagnosis.accepted
}
