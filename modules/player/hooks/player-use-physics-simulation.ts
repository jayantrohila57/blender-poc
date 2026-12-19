"use client"

import {
  type PlayerStore,
  usePlayerStore,
  usePlayerTuning,
} from "@modules/player/stores/player-store"
import { playerMotionStep } from "@modules/player/utils/player-motion-step"
import {
  playerConsumeRespawn,
  playerResolveRespawn,
  playerSessionCurrent,
} from "@modules/player/utils/player-recovery"
import {
  playerClearMotionInput,
  playerResetForWorldSession,
} from "@modules/player/utils/player-reset-for-world-session"
import {
  type WorldGameSession,
  worldAcquireRollValidationContext,
  worldPeekGameSession,
  worldRegisterSessionBeforeReplace,
  worldSessionLifecycleMarkReady,
} from "@modules/world"
import { type RapierRigidBody, useBeforePhysicsStep } from "@workspace/three"
import { type RefObject, useLayoutEffect, useRef } from "react"

type PlayerSimulation = {
  session: WorldGameSession
  body: RapierRigidBody | null
  missingSpawnRevision: number | null
}

function stepPlayer(
  mounted: PlayerSimulation,
  body: RapierRigidBody,
  renderRevision: number
) {
  // Wait for the initial collider mount only. React may trail the volume
  // indefinitely during live edits; an existing body must keep stepping.
  const { session } = mounted
  const revision = session.getRevision()
  const firstStep = mounted.body !== body
  if (firstStep && renderRevision !== revision) return null
  const request = playerConsumeRespawn(session)
  if (!request && mounted.missingSpawnRevision === revision) return null

  const previous = usePlayerStore.getState()
  if (firstStep || request || previous.motion.phase === "respawning") {
    const next = playerResolveRespawn(session, previous, request)
    const spawned = next.motion.phase === "idle"
    mounted.missingSpawnRevision = spawned ? null : next.revision
    return { next, spawned }
  }
  const next = playerMotionStep(
    worldAcquireRollValidationContext(session),
    previous,
    usePlayerTuning.getState()
  )
  return next === previous ? null : { next, spawned: false }
}

function publish(body: RapierRigidBody, next: PlayerStore, spawn: boolean) {
  if (spawn) {
    body.setTranslation(next.position, true)
    body.setRotation(next.orientationQuaternion, true)
  }
  body.setNextKinematicTranslation(next.position)
  body.setNextKinematicRotation(next.orientationQuaternion)
  usePlayerStore.setState(next, true)
}

// The only writer of both the Rapier target and the published player frame.
export function usePlayerPhysicsSimulation(
  bodyRef: RefObject<RapierRigidBody | null>,
  session: WorldGameSession,
  renderRevision: number
) {
  const active = useRef<PlayerSimulation | null>(null)
  useLayoutEffect(() => {
    if (session !== worldPeekGameSession()) return
    active.current = { session, body: null, missingSpawnRevision: null }
    playerResetForWorldSession()
    const unregister = worldRegisterSessionBeforeReplace(() => {
      if (session !== worldPeekGameSession()) return
      active.current = null
      playerResetForWorldSession()
    })
    return () => {
      unregister()
      active.current = null
      if (session === worldPeekGameSession() || !worldPeekGameSession())
        playerResetForWorldSession()
    }
  }, [session])

  useBeforePhysicsStep(() => {
    const body = bodyRef.current
    const mounted = active.current
    if (!body || mounted?.session !== session || !playerSessionCurrent(session))
      return

    const step = stepPlayer(mounted, body, renderRevision)
    if (!step) return
    const { next, spawned } = step
    if (spawned || next.motion.phase === "respawning") playerClearMotionInput()
    // Diagnostic and input subscribers can synchronously replace the session.
    if (
      mounted !== active.current ||
      body !== bodyRef.current ||
      !playerSessionCurrent(session)
    )
      return
    if (spawned) mounted.body = body
    publish(body, next, spawned)
    if (spawned) worldSessionLifecycleMarkReady(session.getSessionGeneration())
  })
}
