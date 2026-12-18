"use client"

import { PHYSICS_WORLD } from "@modules/physics"
import { usePlayerStore } from "@modules/player/stores/player-store"
import { playerComputeDynamicSimulationStep } from "@modules/player/utils/player-apply-dynamic-simulation-step"
import {
  playerKinematicsResetSample,
  playerKinematicsSampleSpeed,
} from "@modules/player/utils/player-kinematics-sampler"
import { playerMovementIsScriptedPhase } from "@modules/player/utils/player-movement-gate"
import { playerPhysicsMaybeHoldIdleGroundPose } from "@modules/player/utils/player-physics-idle-hold"
import { playerPhysicsApplyIdleSupportRecovery } from "@modules/player/utils/player-physics-idle-recovery-step"
import {
  playerPhysicsCanBeginControlledRoll,
  playerPhysicsReadPosition,
} from "@modules/player/utils/player-physics-rigid-body"
import { VOXEL_CUBE_BODY } from "@modules/voxel"
import type { RapierRigidBody } from "@workspace/three"
import { useAfterPhysicsStep } from "@workspace/three"
import type { RefObject } from "react"

const fixedDeltaSeconds = PHYSICS_WORLD.fixedTimestepSeconds
const halfSize = VOXEL_CUBE_BODY.cubeHalfExtentMeters

export function usePlayerPhysicsSimulation(
  bodyRef: RefObject<RapierRigidBody | null>
): void {
  const applySimulationPose = usePlayerStore(
    (state) => state.applySimulationPose
  )

  useAfterPhysicsStep(() => {
    const movementState = usePlayerStore.getState().movementState
    if (playerMovementIsScriptedPhase(movementState)) {
      return
    }

    const body = bodyRef.current
    if (!body) {
      return
    }

    if (movementState === "idle") {
      const { position, orientationQuaternion } = usePlayerStore.getState()
      const held = playerPhysicsMaybeHoldIdleGroundPose(
        body,
        position,
        orientationQuaternion
      )
      if (!held) {
        playerPhysicsApplyIdleSupportRecovery(body)
      }
      return
    }

    const sampledSpeed = playerKinematicsSampleSpeed(
      playerPhysicsReadPosition(body),
      fixedDeltaSeconds
    )
    const step = playerComputeDynamicSimulationStep(
      body,
      halfSize,
      sampledSpeed,
      movementState
    )

    if (step.shouldWakeForFall) {
      body.wakeUp()
    }

    applySimulationPose(step.position, step.orientationQuaternion, {
      movementState: step.movementState,
      speedMetersPerSecond: step.speedMetersPerSecond,
      syncTileWhenAtRest: step.syncTileWhenAtRest,
    })

    if (step.shouldSleep && !body.isSleeping()) {
      playerKinematicsResetSample(step.position)
      body.sleep()
    }
  })
}

export function playerTryConsumeRollWhenPhysicsReady(
  body: RapierRigidBody | null
): boolean {
  if (!body) {
    return false
  }

  return playerPhysicsCanBeginControlledRoll(body)
}
