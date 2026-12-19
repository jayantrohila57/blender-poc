import type { PlayerPosition } from "@modules/player/player.types"
import { PLAYER_PHYSICS } from "@modules/player/player-physics.constants"
import { usePlayerStore } from "@modules/player/stores/player-store"
import {
  playerPhysicsCanStartControlledRoll,
  playerPhysicsHasGroundContact,
} from "@modules/player/utils/player-physics-motion"
import { VOXEL_CUBE_BODY } from "@modules/voxel"
import type { Quaternion, RapierRigidBody } from "@workspace/three"

/** Matches `@dimforge/rapier3d` `RigidBodyType` (dynamic = 0, kinematic position = 2). */
const RAPIER_DYNAMIC = 0
const RAPIER_KINEMATIC_POSITION = 2

export function playerPhysicsCuboidHalfExtents(): readonly [
  number,
  number,
  number,
] {
  return PLAYER_PHYSICS.cuboidHalfExtentsMeters
}

export function playerPhysicsIsAtRest(
  linearSpeedMetersPerSecond: number,
  angularSpeedRadiansPerSecond: number
): boolean {
  return (
    linearSpeedMetersPerSecond <=
      PLAYER_PHYSICS.restingLinearSpeedMetersPerSecond &&
    angularSpeedRadiansPerSecond <=
      PLAYER_PHYSICS.restingAngularSpeedRadiansPerSecond
  )
}

export function playerPhysicsReadSpeeds(body: RapierRigidBody): {
  linearSpeedMetersPerSecond: number
  angularSpeedRadiansPerSecond: number
} {
  const lin = body.linvel()
  const ang = body.angvel()
  return {
    linearSpeedMetersPerSecond: Math.hypot(lin.x, lin.y, lin.z),
    angularSpeedRadiansPerSecond: Math.hypot(ang.x, ang.y, ang.z),
  }
}

export function playerPhysicsCanBeginControlledRoll(
  body: RapierRigidBody
): boolean {
  const translation = body.translation()
  const rotation = body.rotation()
  const speeds = playerPhysicsReadSpeeds(body)
  const pose = {
    x: translation.x,
    y: translation.y,
    z: translation.z,
    quaternionX: rotation.x,
    quaternionY: rotation.y,
    quaternionZ: rotation.z,
    quaternionW: rotation.w,
  }

  return playerPhysicsCanStartControlledRoll({
    hasGroundContact: playerPhysicsHasGroundContact(
      pose,
      VOXEL_CUBE_BODY.cubeHalfExtentMeters
    ),
    linearSpeedMetersPerSecond: speeds.linearSpeedMetersPerSecond,
    angularSpeedRadiansPerSecond: speeds.angularSpeedRadiansPerSecond,
  })
}

/**
 * Roll input gate while scripted idle: use store pose and treat speeds as zero.
 * Rapier often reports non-zero velocity on kinematic bodies after a scripted roll step.
 */
export function playerPhysicsCanBeginControlledRollFromLogicalState(
  body: RapierRigidBody
): boolean {
  const { movementState, orientationQuaternion, position } =
    usePlayerStore.getState()

  const { groundSupportState } = usePlayerStore.getState()

  if (movementState !== "idle" || groundSupportState !== "grounded") {
    return playerPhysicsCanBeginControlledRoll(body)
  }

  const supportTopYMeters = usePlayerStore.getState().supportTopYMeters ?? 0

  return playerPhysicsCanStartControlledRoll({
    hasGroundContact: playerPhysicsHasGroundContact(
      {
        x: position.x,
        y: position.y,
        z: position.z,
        quaternionX: orientationQuaternion.x,
        quaternionY: orientationQuaternion.y,
        quaternionZ: orientationQuaternion.z,
        quaternionW: orientationQuaternion.w,
      },
      VOXEL_CUBE_BODY.cubeHalfExtentMeters,
      supportTopYMeters
    ),
    linearSpeedMetersPerSecond: 0,
    angularSpeedRadiansPerSecond: 0,
  })
}

/** Scripted roll owns the rigid body; simulation must not run on it in parallel. */
export function playerPhysicsEnterRollingMode(body: RapierRigidBody): void {
  body.setAngvel({ x: 0, y: 0, z: 0 }, true)
  body.setLinvel({ x: 0, y: 0, z: 0 }, true)
  body.setBodyType(RAPIER_KINEMATIC_POSITION, true)
}

export function playerPhysicsApplyKinematicPose(
  body: RapierRigidBody,
  position: PlayerPosition,
  quaternion: Quaternion
): void {
  body.setNextKinematicTranslation({
    x: position.x,
    y: position.y,
    z: position.z,
  })
  body.setNextKinematicRotation({
    x: quaternion.x,
    y: quaternion.y,
    z: quaternion.z,
    w: quaternion.w,
  })
}

export function playerPhysicsEnterSimulatedMode(
  body: RapierRigidBody,
  position: PlayerPosition,
  quaternion: Quaternion
): void {
  body.setTranslation({ x: position.x, y: position.y, z: position.z }, true)
  body.setRotation(
    {
      x: quaternion.x,
      y: quaternion.y,
      z: quaternion.z,
      w: quaternion.w,
    },
    true
  )
  body.setAngvel({ x: 0, y: 0, z: 0 }, true)
  body.setLinvel({ x: 0, y: 0, z: 0 }, true)
  body.setBodyType(RAPIER_DYNAMIC, true)
  body.wakeUp()
}

/** Kinematic hold on voxel support — avoids Rapier contact gaps while idle. */
export function playerPhysicsEnterGroundedIdleMode(
  body: RapierRigidBody,
  position: PlayerPosition,
  quaternion: Quaternion
): void {
  playerPhysicsHoldGroundedIdlePose(body, position, quaternion)
}

export function playerPhysicsHoldGroundedIdlePose(
  body: RapierRigidBody,
  position: PlayerPosition,
  quaternion: Quaternion
): void {
  body.setAngvel({ x: 0, y: 0, z: 0 }, true)
  body.setLinvel({ x: 0, y: 0, z: 0 }, true)
  body.setBodyType(RAPIER_KINEMATIC_POSITION, true)
  body.setTranslation({ x: position.x, y: position.y, z: position.z }, true)
  body.setRotation(
    {
      x: quaternion.x,
      y: quaternion.y,
      z: quaternion.z,
      w: quaternion.w,
    },
    true
  )
}

export function playerPhysicsReadPosition(
  body: RapierRigidBody
): PlayerPosition {
  const translation = body.translation()
  return {
    x: translation.x,
    y: translation.y,
    z: translation.z,
  }
}
