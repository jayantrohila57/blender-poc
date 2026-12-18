import type { PlayerMovementState } from "@modules/player/player.types"
import { playerMovementIsScriptedPhase } from "@modules/player/utils/player-movement-gate"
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
    playerMovementIsScriptedPhase(movementState)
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
  const blend = 1 - Math.exp(-focusSmoothingPerSecond * deltaSeconds)
  current.lerp(goal, blend)
  return current
}
