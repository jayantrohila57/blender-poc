import type {
  PlayerMovementState,
  PlayerOrientationQuaternion,
} from "@modules/player/player.types"
import {
  playerPhysicsHasGroundContact,
  playerPhysicsResolveMovementState,
} from "@modules/player/utils/player-physics-motion"
import {
  playerPhysicsIsAtRest,
  playerPhysicsReadPosition,
  playerPhysicsReadSpeeds,
} from "@modules/player/utils/player-physics-rigid-body"
import type { RapierRigidBody } from "@workspace/three"

export type PlayerDynamicSimulationStepResult = {
  position: ReturnType<typeof playerPhysicsReadPosition>
  orientationQuaternion: PlayerOrientationQuaternion
  movementState: PlayerMovementState
  speedMetersPerSecond: number
  syncTileWhenAtRest: boolean
  shouldSleep: boolean
  shouldWakeForFall: boolean
}

export function playerComputeDynamicSimulationStep(
  body: RapierRigidBody,
  halfSizeMeters: number,
  sampledSpeedMetersPerSecond: number,
  currentMovementState: PlayerMovementState
): PlayerDynamicSimulationStepResult {
  const position = playerPhysicsReadPosition(body)
  const rotation = body.rotation()
  const speeds = playerPhysicsReadSpeeds(body)
  const pose = {
    x: position.x,
    y: position.y,
    z: position.z,
    quaternionX: rotation.x,
    quaternionY: rotation.y,
    quaternionZ: rotation.z,
    quaternionW: rotation.w,
  }
  const hasGroundContact = playerPhysicsHasGroundContact(pose, halfSizeMeters)
  const atRest = playerPhysicsIsAtRest(
    speeds.linearSpeedMetersPerSecond,
    speeds.angularSpeedRadiansPerSecond
  )
  const movementState = playerPhysicsResolveMovementState({
    currentMovementState,
    isControlledRoll: false,
    hasGroundContact,
    linearSpeedMetersPerSecond: speeds.linearSpeedMetersPerSecond,
    angularSpeedRadiansPerSecond: speeds.angularSpeedRadiansPerSecond,
  })

  const speedMetersPerSecond =
    movementState === "idle" && atRest ? 0 : sampledSpeedMetersPerSecond

  return {
    position,
    orientationQuaternion: {
      x: rotation.x,
      y: rotation.y,
      z: rotation.z,
      w: rotation.w,
    },
    movementState,
    speedMetersPerSecond,
    syncTileWhenAtRest: movementState === "idle" && atRest && hasGroundContact,
    shouldSleep: movementState === "idle" && atRest && hasGroundContact,
    shouldWakeForFall: currentMovementState === "idle" && !hasGroundContact,
  }
}
