"use client"

import { PHYSICS_WORLD } from "@modules/physics"
import { usePlayerPhysicsSimulation } from "@modules/player/hooks/player-use-physics-simulation"
import { PLAYER_WORLD } from "@modules/player/player.constants"
import type { PlayerTilePosition } from "@modules/player/player.types"
import { PLAYER_PHYSICS } from "@modules/player/player-physics.constants"
import { usePlayerStore } from "@modules/player/stores/player-store"
import { playerComputeCubeRollTransform } from "@modules/player/utils/player-compute-cube-roll-transform"
import {
  type PlayerInputDirection,
  playerDirectionalInputTryConsumeWhenReady,
} from "@modules/player/utils/player-directional-input"
import {
  playerIsometricCardinalToTileDelta,
  playerTileDeltaToWorldDirection,
} from "@modules/player/utils/player-isometric-cardinal-to-tile-delta"
import { playerKinematicsResetSample } from "@modules/player/utils/player-kinematics-sampler"
import { playerMovementAcceptsBufferedRoll } from "@modules/player/utils/player-movement-gate"
import {
  playerPhysicsApplyKinematicPose,
  playerPhysicsCanBeginControlledRoll,
  playerPhysicsEnterGroundedIdleMode,
  playerPhysicsEnterRollingMode,
} from "@modules/player/utils/player-physics-rigid-body"
import { playerTileToWorldPosition } from "@modules/player/utils/player-tile-world-coordinates"
import {
  playerClearActiveRollTargetTile,
  playerSetActiveRollTargetTile,
} from "@modules/player/utils/player-roll-validation-diagnostics"
import { playerRunControlledRollPathValidation } from "@modules/player/utils/player-run-roll-validation-with-diagnostics"
import { VOXEL_CUBE_BODY, VOXEL_UNIT, voxelAddTileDelta } from "@modules/voxel"
import type { WorldVoxelRollValidationContext } from "@modules/world"
import {
  worldAcquireActiveRollMutationLock,
  worldAcquireRollValidationContext,
  worldCanApplyTileDelta,
  worldCreateRollValidationContext,
  worldPeekGameSession,
  worldReleaseActiveRollMutationLock,
} from "@modules/world"
import type { RapierRigidBody } from "@workspace/three"
import { Quaternion, useBeforePhysicsStep, Vector3 } from "@workspace/three"
import type { RefObject } from "react"
import { useRef } from "react"

const HALF_PI = Math.PI / 2
const fixedDeltaSeconds = PHYSICS_WORLD.fixedTimestepSeconds
const moveWorld = new Vector3()
const orientationScratch = new Quaternion()

function playerCanRollCardinal(direction: PlayerInputDirection): boolean {
  const tile = usePlayerStore.getState().tilePosition
  const delta = playerIsometricCardinalToTileDelta(direction)
  return worldCanApplyTileDelta(tile, delta)
}

function playerOrientationFromStore() {
  const { x, y, z, w } = usePlayerStore.getState().orientationQuaternion
  orientationScratch.set(x, y, z, w)
  return orientationScratch
}

export function usePlayerCubeRoll(
  bodyRef: RefObject<RapierRigidBody | null>
): void {
  usePlayerPhysicsSimulation(bodyRef)

  const applyRollFramePose = usePlayerStore((state) => state.applyRollFramePose)
  const commitRollEnd = usePlayerStore((state) => state.commitRollEnd)
  const finishPostRollSettling = usePlayerStore(
    (state) => state.finishPostRollSettling
  )
  const isRollingRef = useRef(false)
  const rollAngleRef = useRef(0)
  const accumulatedQuaternionRef = useRef(playerOrientationFromStore().clone())
  const rollAnchorRef = useRef(
    playerTileToWorldPosition(usePlayerStore.getState().tilePosition)
  )
  const targetTileRef = useRef<PlayerTilePosition>({
    ...usePlayerStore.getState().tilePosition,
  })
  const settlingStepsRef = useRef(0)
  const rollWorldRef = useRef<WorldVoxelRollValidationContext | null>(null)

  const halfSize = VOXEL_CUBE_BODY.cubeHalfExtentMeters
  const tileStep = VOXEL_UNIT.tileSizeMeters
  const rollDurationSeconds = tileStep / PLAYER_WORLD.moveSpeedMetersPerSecond
  const rollAngularSpeed = HALF_PI / rollDurationSeconds

  function beginRoll(
    body: RapierRigidBody,
    cardinal: PlayerInputDirection
  ): void {
    const startTile = usePlayerStore.getState().tilePosition
    const tileDelta = playerIsometricCardinalToTileDelta(cardinal)
    const targetTile = voxelAddTileDelta(startTile, tileDelta)
    const worldDir = playerTileDeltaToWorldDirection(tileDelta)
    moveWorld.set(worldDir.x, 0, worldDir.z)

    accumulatedQuaternionRef.current.copy(playerOrientationFromStore())
    rollAnchorRef.current = playerTileToWorldPosition(startTile)
    targetTileRef.current = targetTile

    const session = worldPeekGameSession()
    if (!session) {
      return
    }

    const validationContext = worldAcquireRollValidationContext(session)

    if (
      !playerRunControlledRollPathValidation({
        anchor: rollAnchorRef.current,
        accumulatedQuaternion: accumulatedQuaternionRef.current,
        halfSizeMeters: halfSize,
        moveWorld,
        startTile,
        targetTile,
        world: validationContext,
      })
    ) {
      return
    }

    playerSetActiveRollTargetTile(targetTile)

    rollWorldRef.current = worldCreateRollValidationContext(
      session.createSnapshot()
    )
    worldAcquireActiveRollMutationLock()

    rollAngleRef.current = 0
    isRollingRef.current = true
    settlingStepsRef.current = 0
    playerPhysicsEnterRollingMode(body)
    playerKinematicsResetSample(rollAnchorRef.current)

    const orientation = accumulatedQuaternionRef.current
    applyRollFramePose(
      rollAnchorRef.current,
      {
        x: orientation.x,
        y: orientation.y,
        z: orientation.z,
        w: orientation.w,
      },
      PLAYER_WORLD.moveSpeedMetersPerSecond
    )
  }

  function drainPostRollSettling(body: RapierRigidBody): void {
    while (settlingStepsRef.current > 0) {
      holdSettlingPose(body)
      settlingStepsRef.current -= 1

      if (settlingStepsRef.current === 0) {
        const { position, orientationQuaternion } = usePlayerStore.getState()
        playerPhysicsEnterGroundedIdleMode(
          body,
          position,
          new Quaternion(
            orientationQuaternion.x,
            orientationQuaternion.y,
            orientationQuaternion.z,
            orientationQuaternion.w
          )
        )
        playerKinematicsResetSample(position)
        finishPostRollSettling()
      }
    }
  }

  function completeRoll(body: RapierRigidBody): void {
    const finalTransform = playerComputeCubeRollTransform({
      anchor: rollAnchorRef.current,
      accumulatedQuaternion: accumulatedQuaternionRef.current,
      halfSizeMeters: halfSize,
      moveWorld,
      rollAngleRadians: HALF_PI,
    })

    accumulatedQuaternionRef.current.copy(finalTransform.quaternion)
    commitRollEnd(targetTileRef.current, {
      x: finalTransform.quaternion.x,
      y: finalTransform.quaternion.y,
      z: finalTransform.quaternion.z,
      w: finalTransform.quaternion.w,
    })

    const snapped = usePlayerStore.getState().position
    const snappedOrientation = usePlayerStore.getState().orientationQuaternion
    playerPhysicsEnterRollingMode(body)
    playerPhysicsApplyKinematicPose(
      body,
      snapped,
      new Quaternion(
        snappedOrientation.x,
        snappedOrientation.y,
        snappedOrientation.z,
        snappedOrientation.w
      )
    )
    playerKinematicsResetSample(snapped)

    isRollingRef.current = false
    rollAngleRef.current = 0
    settlingStepsRef.current = PLAYER_PHYSICS.postRollSettlingPhysicsSteps
    rollWorldRef.current = null
    worldReleaseActiveRollMutationLock()
    playerClearActiveRollTargetTile()
    drainPostRollSettling(body)
  }

  function holdSettlingPose(body: RapierRigidBody): void {
    const { position, orientationQuaternion } = usePlayerStore.getState()
    playerPhysicsEnterRollingMode(body)
    playerPhysicsApplyKinematicPose(
      body,
      position,
      new Quaternion(
        orientationQuaternion.x,
        orientationQuaternion.y,
        orientationQuaternion.z,
        orientationQuaternion.w
      )
    )
  }

  useBeforePhysicsStep(() => {
    const body = bodyRef.current
    if (!body) {
      return
    }

    const movementState = usePlayerStore.getState().movementState

    if (movementState === "settling" && settlingStepsRef.current > 0) {
      holdSettlingPose(body)
      settlingStepsRef.current -= 1

      if (settlingStepsRef.current === 0) {
        const { position, orientationQuaternion } = usePlayerStore.getState()
        playerPhysicsEnterGroundedIdleMode(
          body,
          position,
          new Quaternion(
            orientationQuaternion.x,
            orientationQuaternion.y,
            orientationQuaternion.z,
            orientationQuaternion.w
          )
        )
        playerKinematicsResetSample(position)
        finishPostRollSettling()
      }

      return
    }

    if (isRollingRef.current) {
      rollAngleRef.current = Math.min(
        HALF_PI,
        rollAngleRef.current + rollAngularSpeed * fixedDeltaSeconds
      )

      const transform = playerComputeCubeRollTransform({
        anchor: rollAnchorRef.current,
        accumulatedQuaternion: accumulatedQuaternionRef.current,
        halfSizeMeters: halfSize,
        moveWorld,
        rollAngleRadians: rollAngleRef.current,
      })

      playerPhysicsApplyKinematicPose(
        body,
        transform.position,
        transform.quaternion
      )

      applyRollFramePose(
        {
          x: transform.position.x,
          y: transform.position.y,
          z: transform.position.z,
        },
        {
          x: transform.quaternion.x,
          y: transform.quaternion.y,
          z: transform.quaternion.z,
          w: transform.quaternion.w,
        },
        PLAYER_WORLD.moveSpeedMetersPerSecond
      )

      if (rollAngleRef.current >= HALF_PI - 1e-5) {
        completeRoll(body)
      }

      return
    }

    const bufferedRoll = playerDirectionalInputTryConsumeWhenReady(
      () =>
        playerMovementAcceptsBufferedRoll(
          usePlayerStore.getState().movementState
        ) && playerPhysicsCanBeginControlledRoll(body),
      (direction) => playerCanRollCardinal(direction)
    )

    if (bufferedRoll) {
      beginRoll(body, bufferedRoll)
    }
  })
}
