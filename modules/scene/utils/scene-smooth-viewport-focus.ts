import type { PlayerFrame } from "@modules/player"
import { VOXEL_CUBE_BODY } from "@modules/voxel"
import type { Vector3 } from "@workspace/three"

export function sceneResolveViewportFocusGoal({
  holdRestingCenterHeightDuringScriptedMovement,
  restingCenterHeightMeters,
  source,
  target,
}: {
  holdRestingCenterHeightDuringScriptedMovement: boolean
  restingCenterHeightMeters: number | null
  source: Vector3
  target: Vector3
}): Vector3 {
  target.copy(source)

  if (
    holdRestingCenterHeightDuringScriptedMovement &&
    restingCenterHeightMeters !== null
  ) {
    target.y = restingCenterHeightMeters
  }

  return target
}

export function sceneSmoothViewportFocus({
  current,
  deltaSeconds,
  focusSmoothingPerSecond,
  goal,
}: {
  current: Vector3
  deltaSeconds: number
  focusSmoothingPerSecond: number
  goal: Vector3
}): Vector3 {
  // Don't turn a suspended tab's elapsed time into an instantaneous cut.
  const blend =
    1 - Math.exp(-focusSmoothingPerSecond * Math.min(deltaSeconds, 1 / 15))
  current.lerp(goal, blend)
  return current
}

/** Lock the camera to the support height while rolling and jumping on flat ground.
 * The cube's physical arc remains visible instead of the whole world bobbing with it. */
export function sceneCameraRestingHeight(frame: PlayerFrame): number | null {
  const { motion, position, supportTopYMeters } = frame
  switch (motion.phase) {
    case "rolling":
      return motion.origin.y + motion.rise
    case "idle":
    case "landing":
    case "blocked":
    case "sliding":
      return position.y
    case "jumping":
    case "falling":
      return supportTopYMeters === null
        ? null
        : supportTopYMeters + VOXEL_CUBE_BODY.cubeHalfExtentMeters
    default:
      return null
  }
}
