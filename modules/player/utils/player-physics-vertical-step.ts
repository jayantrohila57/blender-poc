import { PHYSICS_WORLD } from "@modules/physics"
import type {
  PlayerGroundSupportState,
  PlayerOrientationQuaternion,
  PlayerPosition,
} from "@modules/player/player.types"
import { PLAYER_PHYSICS } from "@modules/player/player-physics.constants"
import { usePlayerStore } from "@modules/player/stores/player-store"
import { playerApplySpawnRecovery } from "@modules/player/utils/player-apply-spawn-recovery"
import {
  playerKinematicsResetSample,
  playerKinematicsSampleSpeed,
} from "@modules/player/utils/player-kinematics-sampler"
import { playerRecordLandingDiagnostic } from "@modules/player/utils/player-landing-diagnostics"
import {
  playerPhysicsConstrainFallingBodyMotion,
  playerPhysicsEnterControlledFallMode,
} from "@modules/player/utils/player-physics-fall-mode"
import {
  playerPhysicsMaybeHoldIdleGroundPose,
  playerResetIdleHoldSignature,
} from "@modules/player/utils/player-physics-idle-hold"
import {
  playerQueryLogicalSupportAtPose,
  playerRestingCenterYForSupportTop,
} from "@modules/player/utils/player-physics-logical-support"
import { playerPhysicsSampleRapierFloorContact } from "@modules/player/utils/player-physics-rapier-ground-contact"
import type { PlayerPhysicsRapierContactWorld } from "@modules/player/utils/player-physics-rapier-world.types"
import {
  playerPhysicsEnterGroundedIdleMode,
  playerPhysicsReadPosition,
} from "@modules/player/utils/player-physics-rigid-body"
import { playerWorldToTilePosition } from "@modules/player/utils/player-tile-world-coordinates"
import { worldPeekGameSession } from "@modules/world"
import type { RapierRigidBody } from "@workspace/three"
import { Quaternion } from "@workspace/three"

const landingOrientationScratch = new Quaternion()
let landingStepsRemaining = 0

export function playerPhysicsResetLandingSteps(): void {
  landingStepsRemaining = 0
}

function playerSnapIdleToLogicalSupport(
  position: PlayerPosition,
  supportTopYMeters: number
): PlayerPosition {
  const targetY = playerRestingCenterYForSupportTop(supportTopYMeters)
  const delta = Math.abs(position.y - targetY)
  if (delta <= PLAYER_PHYSICS.idleSupportSnapEpsilonMeters) {
    return position
  }

  return {
    x: position.x,
    y: targetY,
    z: position.z,
  }
}

function playerBeginFallFromIdle(
  body: RapierRigidBody,
  position: PlayerPosition,
  orientationQuaternion: PlayerOrientationQuaternion
): void {
  if (!worldPeekGameSession()) {
    return
  }

  playerPhysicsEnterControlledFallMode(body, position, orientationQuaternion)
  playerResetIdleHoldSignature()
  usePlayerStore.setState({
    movementState: "falling",
    groundSupportState: "falling",
    fallStartCenterYMeters: position.y,
    verticalVelocityMetersPerSecond: 0,
    speedMetersPerSecond: 0,
  })
}

function playerCompleteLanding(
  body: RapierRigidBody,
  position: PlayerPosition,
  orientationQuaternion: PlayerOrientationQuaternion,
  supportTopYMeters: number,
  verticalSpeed: number,
  fallDistanceMeters: number
): void {
  const session = worldPeekGameSession()
  const restingY = playerRestingCenterYForSupportTop(supportTopYMeters)
  const snapped: PlayerPosition = {
    x: position.x,
    y: restingY,
    z: position.z,
  }
  const tile = playerWorldToTilePosition(snapped)

  landingOrientationScratch.set(
    orientationQuaternion.x,
    orientationQuaternion.y,
    orientationQuaternion.z,
    orientationQuaternion.w
  )
  playerPhysicsEnterGroundedIdleMode(body, snapped, landingOrientationScratch)
  playerKinematicsResetSample(snapped)

  if (session) {
    playerRecordLandingDiagnostic({
      supportTopYMeters,
      verticalSpeedMetersPerSecond: verticalSpeed,
      fallDistanceMeters,
      worldRevision: session.getRevision(),
      recordedAtMs: performance.now(),
    })
  }

  usePlayerStore.setState({
    position: snapped,
    tilePosition: tile,
    movementState: "idle",
    groundSupportState: "grounded",
    supportTopYMeters,
    verticalVelocityMetersPerSecond: 0,
    speedMetersPerSecond: 0,
    fallStartCenterYMeters: null,
  })
}

function playerApplyOutOfWorldRecovery(body: RapierRigidBody): boolean {
  const session = worldPeekGameSession()
  if (!session) {
    return false
  }

  const recovery = playerApplySpawnRecovery(session, { force: true })
  if (!recovery.applied) {
    return false
  }

  const next = usePlayerStore.getState()
  landingOrientationScratch.set(
    next.orientationQuaternion.x,
    next.orientationQuaternion.y,
    next.orientationQuaternion.z,
    next.orientationQuaternion.w
  )
  playerPhysicsEnterGroundedIdleMode(
    body,
    next.position,
    landingOrientationScratch
  )
  playerKinematicsResetSample(next.position)
  usePlayerStore.setState({
    groundSupportState: "grounded",
    fallStartCenterYMeters: null,
    verticalVelocityMetersPerSecond: 0,
    supportTopYMeters: playerQueryLogicalSupportAtPose(
      next.position,
      next.orientationQuaternion
    ).supportTopYMeters,
  })
  return true
}

function playerPhysicsAdvanceLandingStep(
  body: RapierRigidBody,
  orientationQuaternion: PlayerOrientationQuaternion
): void {
  const state = usePlayerStore.getState()
  if (landingStepsRemaining > 0) {
    landingStepsRemaining -= 1
    return
  }

  const support = playerQueryLogicalSupportAtPose(
    state.position,
    orientationQuaternion
  )
  if (support.supportTopYMeters === null) {
    return
  }

  playerCompleteLanding(
    body,
    state.position,
    orientationQuaternion,
    support.supportTopYMeters,
    state.verticalVelocityMetersPerSecond,
    state.fallStartCenterYMeters === null
      ? 0
      : Math.max(0, state.fallStartCenterYMeters - state.position.y)
  )
}

function playerPhysicsAdvanceFallingStep(
  body: RapierRigidBody,
  world: PlayerPhysicsRapierContactWorld,
  orientationQuaternion: PlayerOrientationQuaternion
): void {
  const state = usePlayerStore.getState()
  const position = playerPhysicsReadPosition(body)

  playerPhysicsConstrainFallingBodyMotion(body, orientationQuaternion)
  const linear = body.linvel()
  const verticalSpeed = linear.y
  const sampledSpeed = playerKinematicsSampleSpeed(
    position,
    PHYSICS_WORLD.fixedTimestepSeconds
  )

  const logical = playerQueryLogicalSupportAtPose(
    position,
    orientationQuaternion
  )
  const rapierFloor = playerPhysicsSampleRapierFloorContact(world, body)

  const canLand =
    rapierFloor.hasFloorSupport &&
    logical.hasSupport &&
    logical.supportTopYMeters !== null &&
    verticalSpeed <= PLAYER_PHYSICS.landingVerticalSpeedThresholdMetersPerSecond

  usePlayerStore.setState({
    position: { ...position },
    verticalVelocityMetersPerSecond: verticalSpeed,
    speedMetersPerSecond: sampledSpeed,
    supportTopYMeters: logical.supportTopYMeters,
    groundSupportState: canLand ? "landing" : "falling",
    fallStartCenterYMeters: state.fallStartCenterYMeters ?? position.y,
  })

  if (!canLand || logical.supportTopYMeters === null) {
    return
  }

  const snapped: PlayerPosition = {
    x: position.x,
    y: playerRestingCenterYForSupportTop(logical.supportTopYMeters),
    z: position.z,
  }
  landingOrientationScratch.set(
    orientationQuaternion.x,
    orientationQuaternion.y,
    orientationQuaternion.z,
    orientationQuaternion.w
  )
  playerPhysicsEnterGroundedIdleMode(body, snapped, landingOrientationScratch)
  usePlayerStore.setState({
    position: snapped,
    movementState: "landing",
    groundSupportState: "landing",
    verticalVelocityMetersPerSecond: verticalSpeed,
  })
  landingStepsRemaining = PLAYER_PHYSICS.landingSettlingPhysicsSteps
}

function playerPhysicsAdvanceIdleGroundStep(
  body: RapierRigidBody,
  position: PlayerPosition,
  orientationQuaternion: PlayerOrientationQuaternion
): void {
  const state = usePlayerStore.getState()
  const logical = playerQueryLogicalSupportAtPose(
    state.position,
    orientationQuaternion
  )

  if (!logical.hasSupport || logical.supportTopYMeters === null) {
    usePlayerStore.setState({
      groundSupportState: "unsupported" satisfies PlayerGroundSupportState,
      supportTopYMeters: logical.supportTopYMeters,
    })
    playerBeginFallFromIdle(body, position, orientationQuaternion)
    return
  }

  const aligned = playerSnapIdleToLogicalSupport(
    state.position,
    logical.supportTopYMeters
  )

  if (
    aligned.y !== state.position.y ||
    state.groundSupportState !== "grounded" ||
    state.supportTopYMeters !== logical.supportTopYMeters
  ) {
    usePlayerStore.setState({
      position: aligned,
      groundSupportState: "grounded",
      supportTopYMeters: logical.supportTopYMeters,
      verticalVelocityMetersPerSecond: 0,
    })
  }

  playerPhysicsMaybeHoldIdleGroundPose(body, aligned, orientationQuaternion)
}

export function playerPhysicsAdvanceVerticalSupportStep(
  body: RapierRigidBody,
  world: PlayerPhysicsRapierContactWorld
): void {
  const state = usePlayerStore.getState()
  const position = playerPhysicsReadPosition(body)
  const orientationQuaternion = state.orientationQuaternion

  if (position.y < PLAYER_PHYSICS.outOfWorldMinCenterYMeters) {
    playerApplyOutOfWorldRecovery(body)
    return
  }

  if (state.movementState === "landing") {
    playerPhysicsAdvanceLandingStep(body, orientationQuaternion)
    return
  }

  if (state.movementState === "falling") {
    playerPhysicsAdvanceFallingStep(body, world, orientationQuaternion)
    return
  }

  if (state.movementState !== "idle") {
    return
  }

  playerPhysicsAdvanceIdleGroundStep(body, position, orientationQuaternion)
}
