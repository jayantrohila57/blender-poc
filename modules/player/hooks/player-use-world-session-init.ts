"use client"

import { usePlayerStore } from "@modules/player/stores/player-store"
import { playerInitFromWorldSpawn } from "@modules/player/utils/player-init-from-world-spawn"
import { playerKinematicsResetSample } from "@modules/player/utils/player-kinematics-sampler"
import { playerPhysicsEnterGroundedIdleMode } from "@modules/player/utils/player-physics-rigid-body"
import type { WorldGameSession } from "@modules/world/world-voxel.types"
import type { RapierRigidBody } from "@workspace/three"
import { Quaternion } from "@workspace/three"
import type { RefObject } from "react"
import { useEffect, useRef } from "react"

const spawnOrientationScratch = new Quaternion()

export function usePlayerWorldSessionInit(
  bodyRef: RefObject<RapierRigidBody | null>,
  session: WorldGameSession,
  floorCollidersReady: boolean
): void {
  const initializedGenerationRef = useRef<number | null>(null)

  useEffect(() => {
    if (!floorCollidersReady) {
      return
    }

    const generation = session.getSessionGeneration()
    if (initializedGenerationRef.current === generation) {
      return
    }

    playerInitFromWorldSpawn(session)
    initializedGenerationRef.current = generation

    const snapBody = () => {
      const body = bodyRef.current
      if (!body) {
        return false
      }
      const { position, orientationQuaternion } = usePlayerStore.getState()
      spawnOrientationScratch.set(
        orientationQuaternion.x,
        orientationQuaternion.y,
        orientationQuaternion.z,
        orientationQuaternion.w
      )
      playerPhysicsEnterGroundedIdleMode(
        body,
        position,
        spawnOrientationScratch
      )
      playerKinematicsResetSample(position)
      return true
    }

    if (!snapBody()) {
      let frame = 0
      let animationFrame = 0
      const retry = () => {
        frame += 1
        if (snapBody() || frame > 120) {
          return
        }
        animationFrame = requestAnimationFrame(retry)
      }
      animationFrame = requestAnimationFrame(retry)
      return () => {
        cancelAnimationFrame(animationFrame)
      }
    }

    return undefined
  }, [bodyRef, floorCollidersReady, session])
}