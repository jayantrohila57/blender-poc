"use client"

import {
  PLAYER_INITIAL_FRAME,
  type PlayerStore,
  usePlayerStore,
  usePlayerTuning,
} from "@modules/player/stores/player-store"
import { playerMotionStep } from "@modules/player/utils/player-motion-step"
import {
  playerClearMotionInput,
  playerResetForWorldSession,
} from "@modules/player/utils/player-reset-for-world-session"
import { playerRecordSpawnRecoveryDiagnostic } from "@modules/player/utils/player-spawn-recovery-diagnostics"
import {
  type WorldGameSession,
  worldAcquireRollValidationContext,
  worldDeriveRestingWorldPositionForTile,
  worldPeekGameSession,
  worldPeekSessionLifecycle,
  worldRegisterSessionBeforeReplace,
  worldSessionLifecycleMarkReady,
} from "@modules/world"
import { type RapierRigidBody, useBeforePhysicsStep } from "@workspace/three"
import { type RefObject, useLayoutEffect, useRef } from "react"

function spawn(
  session: WorldGameSession,
  previous: PlayerStore
): PlayerStore | null {
  const tile = session.getSpawnState().resolvedTile
  const world = worldAcquireRollValidationContext(session)
  const rest = tile && worldDeriveRestingWorldPositionForTile(world, tile)
  if (!tile || rest?.kind !== "supported") {
    playerRecordSpawnRecoveryDiagnostic({
      status: "no-valid-tile",
      worldRevision: world.revision,
      fromTile: previous.tilePosition,
      toTile: null,
    })
    return null
  }
  if (previous.collision) {
    playerRecordSpawnRecoveryDiagnostic({
      status: previous.collision === "void" ? "out-of-world" : "applied",
      worldRevision: world.revision,
      fromTile: previous.tilePosition,
      toTile: tile,
    })
  }
  return {
    ...PLAYER_INITIAL_FRAME,
    revision: world.revision,
    motion: { phase: "idle" },
    tilePosition: tile,
    position: rest.position,
    supportTopYMeters: rest.supportTopYMeters,
  }
}

function sessionCurrent(session: WorldGameSession, renderRevision: number) {
  const lifecycle = worldPeekSessionLifecycle()
  return (
    session === worldPeekGameSession() &&
    lifecycle.sessionGeneration === session.getSessionGeneration() &&
    (lifecycle.phase === "ready" || lifecycle.phase === "initializing") &&
    renderRevision === session.getRevision()
  )
}

function publish(body: RapierRigidBody, next: PlayerStore) {
  if (next.motion.phase === "respawning") playerClearMotionInput()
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
  const mounted = useRef<RapierRigidBody | null>(null)
  const missingSpawnRevision = useRef<number | null>(null)
  useLayoutEffect(() => {
    if (session !== worldPeekGameSession()) return
    mounted.current = null
    missingSpawnRevision.current = null
    playerResetForWorldSession()
    const unregister = worldRegisterSessionBeforeReplace(
      playerResetForWorldSession
    )
    return () => {
      unregister()
      mounted.current = null
      if (session === worldPeekGameSession() || !worldPeekGameSession())
        playerResetForWorldSession()
    }
  }, [session])

  useBeforePhysicsStep(() => {
    const body = bodyRef.current
    if (
      !body ||
      !sessionCurrent(session, renderRevision) ||
      missingSpawnRevision.current === renderRevision
    )
      return
    const previous = usePlayerStore.getState()
    const initializing =
      mounted.current !== body || previous.motion.phase === "respawning"
    const next = initializing
      ? spawn(session, previous)
      : playerMotionStep(
          worldAcquireRollValidationContext(session),
          previous,
          usePlayerTuning.getState()
        )
    if (!next) {
      missingSpawnRevision.current = renderRevision
      return
    }
    if (next === previous) return
    if (initializing) {
      mounted.current = body
      missingSpawnRevision.current = null
      body.setTranslation(next.position, true)
      body.setRotation(next.orientationQuaternion, true)
    }
    publish(body, next)
    if (initializing)
      worldSessionLifecycleMarkReady(session.getSessionGeneration())
  })
}
