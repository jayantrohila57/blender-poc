"use client"

import {
  playerSampleKinematics,
  usePlayerStore,
} from "@modules/player/stores/player-store"
import {
  playerPhysicsCanBeginControlledRoll,
  playerPhysicsIsAtRest,
  playerPhysicsReadPosition,
  playerPhysicsReadSpeeds,
} from "@modules/player/utils/player-physics-rigid-body"
import type { RapierRigidBody } from "@workspace/three"
import { useAfterPhysicsStep } from "@workspace/three"
import type { RefObject } from "react"
import { useRef } from "react"

export function usePlayerPhysicsSimulation(
  bodyRef: RefObject<RapierRigidBody | null>
): void {
  const applySimulationPose = usePlayerStore(
    (state) => state.applySimulationPose
  )
  const setKinematics = usePlayerStore((state) => state.setKinematics)
  const previousPositionRef = useRef({
    ...usePlayerStore.getState().position,
  })
  const fixedDeltaSeconds = 1 / 60

  useAfterPhysicsStep(() => {
    if (usePlayerStore.getState().isRolling) {
      return
    }

    const body = bodyRef.current
    if (!body) {
      return
    }

    const position = playerPhysicsReadPosition(body)
    const rotation = body.rotation()
    const speeds = playerPhysicsReadSpeeds(body)
    const atRest = playerPhysicsIsAtRest(
      speeds.linearSpeedMetersPerSecond,
      speeds.angularSpeedRadiansPerSecond
    )

    applySimulationPose(
      position,
      { x: rotation.x, y: rotation.y, z: rotation.z, w: rotation.w },
      { syncTileWhenAtRest: atRest }
    )

    const kinematics = playerSampleKinematics(
      position,
      previousPositionRef.current,
      fixedDeltaSeconds
    )
    previousPositionRef.current = { ...position }
    setKinematics(kinematics)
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
