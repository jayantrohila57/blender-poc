import type {
  PlayerOrientationQuaternion,
  PlayerPosition,
} from "@modules/player/player.types"
import { playerComputeCubeCornerMinY } from "@modules/player/utils/player-compute-cube-roll-transform"
import { VOXEL_CUBE_BODY } from "@modules/voxel"
import {
  worldAcquireRollValidationContext,
  worldPeekGameSession,
  worldQueryCubeHasSupportAtMinY,
  worldQueryMinSupportTopUnderCube,
} from "@modules/world"
import { Quaternion, Vector3 } from "@workspace/three"

const positionScratch = new Vector3()
const quaternionScratch = new Quaternion()

export type PlayerLogicalSupportSnapshot = Readonly<{
  hasSupport: boolean
  supportTopYMeters: number | null
}>

export function playerQueryLogicalSupportAtPose(
  position: PlayerPosition,
  orientationQuaternion: PlayerOrientationQuaternion
): PlayerLogicalSupportSnapshot {
  const session = worldPeekGameSession()
  if (!session) {
    return { hasSupport: false, supportTopYMeters: null }
  }

  positionScratch.set(position.x, position.y, position.z)
  quaternionScratch.set(
    orientationQuaternion.x,
    orientationQuaternion.y,
    orientationQuaternion.z,
    orientationQuaternion.w
  )

  const halfSize = VOXEL_CUBE_BODY.cubeHalfExtentMeters
  const cubeMinY = playerComputeCubeCornerMinY(
    positionScratch,
    quaternionScratch,
    halfSize
  )

  const context = worldAcquireRollValidationContext(session)
  const supportTopYMeters = worldQueryMinSupportTopUnderCube(
    context,
    positionScratch,
    quaternionScratch,
    halfSize,
    cubeMinY
  )

  if (supportTopYMeters === null) {
    return { hasSupport: false, supportTopYMeters: null }
  }

  const hasSupport = worldQueryCubeHasSupportAtMinY(
    context,
    positionScratch,
    quaternionScratch,
    halfSize,
    cubeMinY
  )

  return { hasSupport, supportTopYMeters }
}

export function playerRestingCenterYForSupportTop(
  supportTopYMeters: number
): number {
  return supportTopYMeters + VOXEL_CUBE_BODY.cubeHalfExtentMeters
}
