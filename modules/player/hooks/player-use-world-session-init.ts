"use client"

import { usePlayerStore } from "@modules/player/stores/player-store"
import { playerInitFromWorldSpawn } from "@modules/player/utils/player-init-from-world-spawn"
import { playerKinematicsResetSample } from "@modules/player/utils/player-kinematics-sampler"
import { playerPhysicsEnterGroundedIdleMode } from "@modules/player/utils/player-physics-rigid-body"
import {
  worldPeekSessionLifecycle,
  worldSessionLifecycleMarkReady,
} from "@modules/world/utils/world-session-lifecycle"
import type { WorldGameSession } from "@modules/world/world-voxel.types"
import type { RapierRigidBody } from "@workspace/three"
import { Quaternion } from "@workspace/three"
import type { RefObject } from "react"
import { useEffect, useRef } from "react"

const spawnOrientationScratch = new Quaternion()
const MAX_INIT_BODY_RETRY_FRAMES = 240

export function usePlayerWorldSessionInit(
  bodyRef: RefObject<RapierRigidBody | null>,
  session: WorldGameSession,
  floorCollidersReady: boolean,
  spawnResolved: boolean,
  markLifecycleReady: boolean
): void {
  const initializedGenerationRef = useRef<number | null>(null)

  useEffect(() => {
    if (!floorCollidersReady || !spawnResolved) {
      return
    }

    const generation = session.getSessionGeneration()

    const snapBody = (): boolean => {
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

    const finalizeSessionInit = (): boolean => {
      if (!snapBody()) {
        return false
      }
      initializedGenerationRef.current = generation
      if (markLifecycleReady) {
        worldSessionLifecycleMarkReady(generation)
      }
      return true
    }

    if (initializedGenerationRef.current === generation) {
      const lifecyclePhase = worldPeekSessionLifecycle().phase
      if (
        markLifecycleReady &&
        lifecyclePhase !== "ready" &&
        lifecyclePhase !== "loading" &&
        lifecyclePhase !== "resetting"
      ) {
        finalizeSessionInit()
      }
      return
    }

    const applied = playerInitFromWorldSpawn(session)
    if (!applied) {
      return
    }

    if (finalizeSessionInit()) {
      return
    }

    let frame = 0
    let animationFrame = 0
    const retry = () => {
      frame += 1
      if (finalizeSessionInit()) {
        return
      }
      if (frame >= MAX_INIT_BODY_RETRY_FRAMES) {
        initializedGenerationRef.current = generation
        if (markLifecycleReady) {
          worldSessionLifecycleMarkReady(generation)
        }
        return
      }
      animationFrame = requestAnimationFrame(retry)
    }
    animationFrame = requestAnimationFrame(retry)
    return () => {
      cancelAnimationFrame(animationFrame)
    }
  }, [bodyRef, floorCollidersReady, markLifecycleReady, session, spawnResolved])
}
