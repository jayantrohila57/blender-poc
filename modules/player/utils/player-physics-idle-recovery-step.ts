import { usePlayerStore } from "@modules/player/stores/player-store"
import { playerApplySpawnRecovery } from "@modules/player/utils/player-apply-spawn-recovery"
import { playerKinematicsResetSample } from "@modules/player/utils/player-kinematics-sampler"
import { playerResetIdleHoldSignatureForTests } from "@modules/player/utils/player-physics-idle-hold"
import { playerPhysicsEnterGroundedIdleMode } from "@modules/player/utils/player-physics-rigid-body"
import { worldPeekGameSession } from "@modules/world"
import type { RapierRigidBody } from "@workspace/three"
import { Quaternion } from "@workspace/three"

const idleRecoveryOrientationScratch = new Quaternion()

export function playerPhysicsApplyIdleSupportRecovery(
  body: RapierRigidBody
): void {
  const session = worldPeekGameSession()
  if (!session) {
    return
  }

  const recovery = playerApplySpawnRecovery(session)
  if (!recovery.applied || !recovery.tile) {
    return
  }

  playerResetIdleHoldSignatureForTests()
  const next = usePlayerStore.getState()
  idleRecoveryOrientationScratch.set(
    next.orientationQuaternion.x,
    next.orientationQuaternion.y,
    next.orientationQuaternion.z,
    next.orientationQuaternion.w
  )
  playerPhysicsEnterGroundedIdleMode(
    body,
    next.position,
    idleRecoveryOrientationScratch
  )
  playerKinematicsResetSample(next.position)
}