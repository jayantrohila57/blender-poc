import type { PlayerMovementState } from "@modules/player"
import type { Vector3 } from "@workspace/three"

export function sceneResolveViewportFocusGoal({
  holdRestingCenterHeightDuringScriptedMovement,
  movementState,
  restingCenterHeightMeters,
  source,
  target,
}: {
  holdRestingCenterHeightDuringScriptedMovement: boolean
  movementState: PlayerMovementState
  restingCenterHeightMeters: number
  source: Vector3
  target: Vector3
}): Vector3 {
  target.copy(source)

  if (
    holdRestingCenterHeightDuringScriptedMovement &&
    movementState === "rolling"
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
