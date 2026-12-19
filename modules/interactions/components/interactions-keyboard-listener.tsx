"use client"

import {
  interactionsDispatchKey,
  interactionsIsEditUndoKey,
  interactionsIsGameplayKey,
} from "@modules/interactions/utils/interactions-keyboard-handler"
import { labPeekScenarioCapabilities } from "@modules/lab/utils/lab-scenario-session"
import { usePlayerStore } from "@modules/player/stores/player-store"
import { playerHeldDirection } from "@modules/player/utils/player-directional-input"
import { playerIsGameplayInputBlockedFromDocument } from "@modules/player/utils/player-is-gameplay-input-blocked"
import { worldPeekGameSession } from "@modules/world"
import { useEffect } from "react"

export function InteractionsKeyboardListener() {
  const frame = usePlayerStore()

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const caps = labPeekScenarioCapabilities()
      const editUndo = interactionsIsEditUndoKey(caps, event)
      if (!interactionsIsGameplayKey(event, editUndo)) return
      if (playerIsGameplayInputBlockedFromDocument()) return
      const session = worldPeekGameSession()
      if (!session) return
      interactionsDispatchKey(
        session,
        frame,
        caps,
        event,
        editUndo ? "up" : playerHeldDirection()
      )
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [frame])

  return null
}
