"use client"

import { gameplayObservePlayerFrame } from "@modules/gameplay"
import { usePlayerStore } from "@modules/player"
import type { WorldGameSession } from "@modules/world"
import { useAfterPhysicsStep } from "@workspace/three"

export function SceneGameplayObserver({
  session,
}: Readonly<{ session: WorldGameSession }>) {
  useAfterPhysicsStep(() => {
    gameplayObservePlayerFrame(session, usePlayerStore.getState())
  })
  return null
}
