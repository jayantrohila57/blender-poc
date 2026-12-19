"use client"

import { usePlayerStore } from "@modules/player/stores/player-store"
import { playerMovementIsScriptedPhase } from "@modules/player/utils/player-movement-gate"
import type { PlayerPhysicsRapierContactWorld } from "@modules/player/utils/player-physics-rapier-world.types"
import { playerPhysicsAdvanceVerticalSupportStep } from "@modules/player/utils/player-physics-vertical-step"
import type { RapierRigidBody } from "@workspace/three"
import { useAfterPhysicsStep, useRapier } from "@workspace/three"
import type { RefObject } from "react"

export function usePlayerPhysicsSimulation(
  bodyRef: RefObject<RapierRigidBody | null>
): void {
  const { world } = useRapier()

  useAfterPhysicsStep(() => {
    const movementState = usePlayerStore.getState().movementState
    if (playerMovementIsScriptedPhase(movementState)) {
      return
    }

    const body = bodyRef.current
    if (!body) {
      return
    }

    playerPhysicsAdvanceVerticalSupportStep(
      body,
      world as PlayerPhysicsRapierContactWorld
    )
  })
}
