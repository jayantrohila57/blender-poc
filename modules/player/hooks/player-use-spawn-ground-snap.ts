"use client"

import { usePlayerStore } from "@modules/player/stores/player-store"
import { playerKinematicsResetSample } from "@modules/player/utils/player-kinematics-sampler"
import { playerPhysicsEnterGroundedIdleMode } from "@modules/player/utils/player-physics-rigid-body"
import type { RapierRigidBody } from "@workspace/three"
import { Quaternion } from "@workspace/three"
import type { RefObject } from "react"
import { useEffect, useRef } from "react"

/** Places the Rapier body on the logical tile pose after voxel floor colliders exist. */
export function usePlayerSpawnGroundSnap(
  bodyRef: RefObject<RapierRigidBody | null>,
  floorCollidersReady: boolean
): void {
  const snappedRef = useRef(false)

  useEffect(() => {
    if (!floorCollidersReady || snappedRef.current) {
      return
    }

    const snap = () => {
      const body = bodyRef.current
      if (!body) {
        return false
      }

      const movementState = usePlayerStore.getState().movementState
      if (movementState === "rolling" || movementState === "settling") {
        snappedRef.current = true
        return true
      }

      usePlayerStore.getState().snapWorldPositionToTiles()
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
      snappedRef.current = true
      return true
    }

    if (snap()) {
      return
    }

    let frame = 0
    let animationFrame = 0
    const retry = () => {
      frame += 1
      if (snap() || frame > 120) {
        return
      }
      animationFrame = requestAnimationFrame(retry)
    }
    animationFrame = requestAnimationFrame(retry)
    return () => {
      cancelAnimationFrame(animationFrame)
    }
  }, [bodyRef, floorCollidersReady])
}
