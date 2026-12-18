import type {
  PlayerOrientationQuaternion,
  PlayerPosition,
} from "@modules/player/player.types"
import { playerEvaluateTileRestingValidity } from "@modules/player/utils/player-evaluate-tile-resting-validity"
import { playerPhysicsHoldGroundedIdlePose } from "@modules/player/utils/player-physics-rigid-body"
import { playerWorldToTilePosition } from "@modules/player/utils/player-tile-world-coordinates"
import { worldPeekGameSession } from "@modules/world"
import type { RapierRigidBody } from "@workspace/three"
import { Quaternion } from "@workspace/three"

const idleHoldQuaternionScratch = new Quaternion()
let lastIdleHoldSignature: string | null = null

function playerIdleHoldSignature(
  position: PlayerPosition,
  orientationQuaternion: PlayerOrientationQuaternion
): string {
  return [
    position.x,
    position.y,
    position.z,
    orientationQuaternion.x,
    orientationQuaternion.y,
    orientationQuaternion.z,
    orientationQuaternion.w,
  ].join("|")
}

/** Returns false when the tile is not a valid rest (caller should recover, not kinematic-hold). */
export function playerPhysicsMaybeHoldIdleGroundPose(
  body: RapierRigidBody,
  position: PlayerPosition,
  orientationQuaternion: PlayerOrientationQuaternion
): boolean {
  const session = worldPeekGameSession()
  if (!session) {
    lastIdleHoldSignature = null
    return false
  }

  const tile = playerWorldToTilePosition(position)
  const validity = playerEvaluateTileRestingValidity(tile, session)
  if (!validity.supported) {
    lastIdleHoldSignature = null
    return false
  }

  const signature = playerIdleHoldSignature(position, orientationQuaternion)
  if (signature === lastIdleHoldSignature) {
    return true
  }

  lastIdleHoldSignature = signature
  idleHoldQuaternionScratch.set(
    orientationQuaternion.x,
    orientationQuaternion.y,
    orientationQuaternion.z,
    orientationQuaternion.w
  )
  playerPhysicsHoldGroundedIdlePose(body, position, idleHoldQuaternionScratch)
  return true
}

/** Drops the cached idle-hold pose signature (session replacement). */
export function playerResetIdleHoldSignature(): void {
  lastIdleHoldSignature = null
}
