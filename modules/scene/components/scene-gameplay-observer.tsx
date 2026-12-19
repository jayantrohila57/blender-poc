"use client"

import { entitiesTickSession } from "@modules/entities"
import { gameplayObservePlayerFrame } from "@modules/gameplay"
import { usePlayerStore } from "@modules/player"
import type { WorldGameSession } from "@modules/world"
import { useAfterPhysicsStep, useFrame } from "@workspace/three"
import { useRef } from "react"

export function SceneGameplayObserver({
  session,
}: Readonly<{ session: WorldGameSession }>) {
  const lastTickMs = useRef(performance.now())
  useFrame(() => {
    const now = performance.now()
    const deltaMs = now - lastTickMs.current
    lastTickMs.current = now
    entitiesTickSession(
      session,
      usePlayerStore.getState().tilePosition,
      deltaMs
    )
  })
  useAfterPhysicsStep(() => {
    gameplayObservePlayerFrame(session, usePlayerStore.getState())
  })
  return null
}
