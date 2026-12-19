import type { PlayerMovementState } from "@modules/player/player.types"
import { PLAYER_PHYSICS } from "@modules/player/player-physics.constants"
import { playerComputeCubeCornerMinY } from "@modules/player/utils/player-compute-cube-roll-transform"
import { playerPhysicsIsAtRest } from "@modules/player/utils/player-physics-rigid-body"
import { Quaternion, Vector3 } from "@workspace/three"

export type PlayerPhysicsPose = {
  x: number
  y: number
  z: number
  quaternionX: number
  quaternionY: number
  quaternionZ: number
  quaternionW: number
}

export function playerPhysicsHasGroundContact(
  pose: PlayerPhysicsPose,
  halfSizeMeters: number,
  supportTopYMeters = 0
): boolean {
  const minY = playerComputeCubeCornerMinY(
    new Vector3(pose.x, pose.y, pose.z),
    new Quaternion(
      pose.quaternionX,
      pose.quaternionY,
      pose.quaternionZ,
      pose.quaternionW
    ),
    halfSizeMeters
  )

  return (
    minY >= supportTopYMeters - PLAYER_PHYSICS.groundContactToleranceMeters &&
    minY <= supportTopYMeters + PLAYER_PHYSICS.groundContactMaxLiftMeters
  )
}

export function playerPhysicsResolveMovementState({
  currentMovementState,
  isControlledRoll,
  hasGroundContact,
  linearSpeedMetersPerSecond,
  angularSpeedRadiansPerSecond,
}: {
  currentMovementState: PlayerMovementState
  isControlledRoll: boolean
  hasGroundContact: boolean
  linearSpeedMetersPerSecond: number
  angularSpeedRadiansPerSecond: number
}): PlayerMovementState {
  if (isControlledRoll) {
    return "rolling"
  }

  if (currentMovementState === "idle") {
    return hasGroundContact ? "idle" : "falling"
  }

  if (currentMovementState === "settling") {
    return playerPhysicsIsAtRest(
      linearSpeedMetersPerSecond,
      angularSpeedRadiansPerSecond
    )
      ? "idle"
      : "settling"
  }

  if (!hasGroundContact) {
    return "falling"
  }

  if (
    !playerPhysicsIsAtRest(
      linearSpeedMetersPerSecond,
      angularSpeedRadiansPerSecond
    )
  ) {
    return "settling"
  }

  return "idle"
}

export function playerPhysicsCanStartControlledRoll({
  hasGroundContact,
  linearSpeedMetersPerSecond,
  angularSpeedRadiansPerSecond,
}: {
  hasGroundContact: boolean
  linearSpeedMetersPerSecond: number
  angularSpeedRadiansPerSecond: number
}): boolean {
  if (!hasGroundContact) {
    return false
  }

  return playerPhysicsIsAtRest(
    linearSpeedMetersPerSecond,
    angularSpeedRadiansPerSecond
  )
}
