import type { PlayerPosition } from "@modules/player/player.types"
import { playerComputeCubeRollTransform } from "@modules/player/utils/player-compute-cube-roll-transform"
import { playerRollPathSampleAllowsPose } from "@modules/player/utils/player-roll-path-sample"
import {
  playerRollPathValidationStatsRecordPose,
  playerRollPathValidationStatsRecordSubdivision,
} from "@modules/player/utils/player-roll-path-validation-stats"
import type { WorldVoxelRollValidationContext } from "@modules/world"
import { WORLD_PLAYER_ROLL_PHYSICS } from "@modules/world"
import type { Quaternion, Vector3 } from "@workspace/three"

const cornerScratchA = { x: 0, y: 0, z: 0 }
const cornerScratchB = { x: 0, y: 0, z: 0 }

export function playerRollPathMaxCornerDisplacementMeters(
  anchor: PlayerPosition,
  accumulatedQuaternion: Quaternion,
  halfSizeMeters: number,
  moveWorld: Vector3,
  angleRadiansA: number,
  angleRadiansB: number
): number {
  const poseA = playerComputeCubeRollTransform({
    anchor,
    accumulatedQuaternion,
    halfSizeMeters,
    moveWorld,
    rollAngleRadians: angleRadiansA,
  })
  const poseB = playerComputeCubeRollTransform({
    anchor,
    accumulatedQuaternion,
    halfSizeMeters,
    moveWorld,
    rollAngleRadians: angleRadiansB,
  })

  const h = halfSizeMeters
  let maxDistance = 0
  for (const sx of [-1, 1] as const) {
    for (const sy of [-1, 1] as const) {
      for (const sz of [-1, 1] as const) {
        const lx = sx * h
        const ly = sy * h
        const lz = sz * h

        playerTransformLocalCorner(lx, ly, lz, poseA, cornerScratchA)
        playerTransformLocalCorner(lx, ly, lz, poseB, cornerScratchB)

        const dx = cornerScratchB.x - cornerScratchA.x
        const dy = cornerScratchB.y - cornerScratchA.y
        const dz = cornerScratchB.z - cornerScratchA.z
        const distance = Math.hypot(dx, dy, dz)
        if (distance > maxDistance) {
          maxDistance = distance
        }
      }
    }
  }

  return maxDistance
}

function playerTransformLocalCorner(
  localX: number,
  localY: number,
  localZ: number,
  pose: { position: Vector3; quaternion: Quaternion },
  target: { x: number; y: number; z: number }
): void {
  const q = pose.quaternion
  target.x =
    pose.position.x +
    (1 - 2 * (q.y * q.y + q.z * q.z)) * localX +
    2 * (q.x * q.y - q.w * q.z) * localY +
    2 * (q.x * q.z + q.w * q.y) * localZ
  target.y =
    pose.position.y +
    2 * (q.x * q.y + q.w * q.z) * localX +
    (1 - 2 * (q.x * q.x + q.z * q.z)) * localY +
    2 * (q.y * q.z - q.w * q.x) * localZ
  target.z =
    pose.position.z +
    2 * (q.x * q.z - q.w * q.y) * localX +
    2 * (q.y * q.z + q.w * q.x) * localY +
    (1 - 2 * (q.x * q.x + q.y * q.y)) * localZ
}

export function playerRollPathSegmentNeedsSubdivision(
  anchor: PlayerPosition,
  accumulatedQuaternion: Quaternion,
  halfSizeMeters: number,
  moveWorld: Vector3,
  angleRadiansA: number,
  angleRadiansB: number,
  subdivisionDepth: number
): boolean {
  const span = angleRadiansB - angleRadiansA
  if (span <= WORLD_PLAYER_ROLL_PHYSICS.sweptMinSegmentRadians) {
    return false
  }
  if (subdivisionDepth >= WORLD_PLAYER_ROLL_PHYSICS.sweptMaxSubdivisionDepth) {
    return false
  }

  const displacement = playerRollPathMaxCornerDisplacementMeters(
    anchor,
    accumulatedQuaternion,
    halfSizeMeters,
    moveWorld,
    angleRadiansA,
    angleRadiansB
  )

  return (
    displacement > WORLD_PLAYER_ROLL_PHYSICS.sweptMaxCornerDisplacementMeters
  )
}

export function playerRollPathValidateSweptInterval(
  world: WorldVoxelRollValidationContext,
  anchor: PlayerPosition,
  accumulatedQuaternion: Quaternion,
  halfSizeMeters: number,
  moveWorld: Vector3,
  angleRadiansA: number,
  angleRadiansB: number,
  subdivisionDepth: number
): boolean {
  const span = angleRadiansB - angleRadiansA
  if (span <= 0) {
    return true
  }

  const validateAngle = (rollAngleRadians: number): boolean => {
    playerRollPathValidationStatsRecordPose()
    const { position, quaternion } = playerComputeCubeRollTransform({
      anchor,
      accumulatedQuaternion,
      halfSizeMeters,
      moveWorld,
      rollAngleRadians,
    })
    return playerRollPathSampleAllowsPose(
      world,
      halfSizeMeters,
      position,
      quaternion
    )
  }

  if (!validateAngle(angleRadiansA) || !validateAngle(angleRadiansB)) {
    return false
  }

  if (
    !playerRollPathSegmentNeedsSubdivision(
      anchor,
      accumulatedQuaternion,
      halfSizeMeters,
      moveWorld,
      angleRadiansA,
      angleRadiansB,
      subdivisionDepth
    )
  ) {
    const mid = (angleRadiansA + angleRadiansB) * 0.5
    return validateAngle(mid)
  }

  const mid = (angleRadiansA + angleRadiansB) * 0.5
  playerRollPathValidationStatsRecordSubdivision()
  return (
    playerRollPathValidateSweptInterval(
      world,
      anchor,
      accumulatedQuaternion,
      halfSizeMeters,
      moveWorld,
      angleRadiansA,
      mid,
      subdivisionDepth + 1
    ) &&
    playerRollPathValidateSweptInterval(
      world,
      anchor,
      accumulatedQuaternion,
      halfSizeMeters,
      moveWorld,
      mid,
      angleRadiansB,
      subdivisionDepth + 1
    )
  )
}

/** Conservatively validates the roll arc with coarse segment seeds plus bounded adaptive subdivision. */
export function playerValidateRollPathSwept(
  world: WorldVoxelRollValidationContext,
  anchor: PlayerPosition,
  accumulatedQuaternion: Quaternion,
  halfSizeMeters: number,
  moveWorld: Vector3
): boolean {
  const segmentCount = WORLD_PLAYER_ROLL_PHYSICS.pathSampleCount
  for (let index = 0; index < segmentCount; index += 1) {
    const start = (Math.PI / 2) * (index / segmentCount)
    const end = (Math.PI / 2) * ((index + 1) / segmentCount)
    if (
      !playerRollPathValidateSweptInterval(
        world,
        anchor,
        accumulatedQuaternion,
        halfSizeMeters,
        moveWorld,
        start,
        end,
        0
      )
    ) {
      return false
    }
  }

  return true
}
