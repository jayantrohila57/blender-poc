import type {
  PlayerOrientationQuaternion,
  PlayerPosition,
  PlayerTilePosition,
} from "@modules/player/player.types"
import {
  playerPeekActiveRollTargetTile,
  playerPeekRollValidationDiagnostic,
} from "@modules/player/utils/player-roll-validation-diagnostics"
import { VOXEL_CUBE_BODY } from "@modules/voxel"
import {
  worldAcquireRollValidationContext,
  worldPeekGameSession,
  worldQueryMinSupportTopUnderCube,
  worldQueryTileTraversalEligible,
} from "@modules/world"
import { Quaternion, Vector3 } from "@workspace/three"

const positionScratch = new Vector3()
const quaternionScratch = new Quaternion()

export type PlayerTraversalInspectorSnapshot = {
  targetTile: PlayerTilePosition | null
  supportTopYMeters: number | null
  targetTraversalEligible: boolean | null
  worldRevision: number | null
}

export function playerReadTraversalInspectorSnapshot({
  tilePosition,
  position,
  orientationQuaternion,
}: {
  tilePosition: PlayerTilePosition
  position: PlayerPosition
  orientationQuaternion: PlayerOrientationQuaternion
}): PlayerTraversalInspectorSnapshot {
  const targetTile =
    playerPeekActiveRollTargetTile() ??
    playerPeekRollValidationDiagnostic()?.targetTile ??
    null

  const session = worldPeekGameSession()
  if (!session) {
    return {
      targetTile,
      supportTopYMeters: null,
      targetTraversalEligible: null,
      worldRevision: null,
    }
  }

  const context = worldAcquireRollValidationContext(session)
  positionScratch.set(position.x, position.y, position.z)
  quaternionScratch.set(
    orientationQuaternion.x,
    orientationQuaternion.y,
    orientationQuaternion.z,
    orientationQuaternion.w
  )

  const halfSize = VOXEL_CUBE_BODY.cubeHalfExtentMeters
  const cubeMinY = position.y - halfSize
  const supportTopYMeters = worldQueryMinSupportTopUnderCube(
    context,
    positionScratch,
    quaternionScratch,
    halfSize,
    cubeMinY
  )

  const probeTile = targetTile ?? tilePosition
  const targetTraversalEligible = worldQueryTileTraversalEligible(
    context,
    probeTile
  )

  return {
    targetTile,
    supportTopYMeters,
    targetTraversalEligible,
    worldRevision: session.getRevision(),
  }
}