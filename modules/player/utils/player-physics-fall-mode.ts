import { PHYSICS_WORLD } from "@modules/physics"
import type {
  PlayerOrientationQuaternion,
  PlayerPosition,
} from "@modules/player/player.types"
import { PLAYER_PHYSICS } from "@modules/player/player-physics.constants"
import { playerPhysicsEnterSimulatedMode } from "@modules/player/utils/player-physics-rigid-body"
import type { RapierRigidBody } from "@workspace/three"
import { Quaternion } from "@workspace/three"

const orientationScratch = new Quaternion()

export function playerPhysicsEnterControlledFallMode(
  body: RapierRigidBody,
  position: PlayerPosition,
  orientationQuaternion: PlayerOrientationQuaternion
): void {
  orientationScratch.set(
    orientationQuaternion.x,
    orientationQuaternion.y,
    orientationQuaternion.z,
    orientationQuaternion.w
  )
  playerPhysicsEnterSimulatedMode(body, position, orientationScratch)
  body.lockRotations(true, true)
  body.setEnabledTranslations(true, true, true, true)
}

export function playerPhysicsConstrainFallingBodyMotion(
  body: RapierRigidBody,
  orientationQuaternion: PlayerOrientationQuaternion
): void {
  const linear = body.linvel()
  const damp = PLAYER_PHYSICS.fallHorizontalSpeedDampMetersPerSecondSquared
  const dt = PHYSICS_WORLD.fixedTimestepSeconds
  const horizontalCap = Math.max(0, Math.abs(linear.x) - damp * dt)
  const horizontalCapZ = Math.max(0, Math.abs(linear.z) - damp * dt)

  body.setLinvel(
    {
      x: Math.sign(linear.x) * horizontalCap,
      y: linear.y,
      z: Math.sign(linear.z) * horizontalCapZ,
    },
    true
  )
  body.setAngvel({ x: 0, y: 0, z: 0 }, true)
  body.setRotation(
    {
      x: orientationQuaternion.x,
      y: orientationQuaternion.y,
      z: orientationQuaternion.z,
      w: orientationQuaternion.w,
    },
    true
  )
}
