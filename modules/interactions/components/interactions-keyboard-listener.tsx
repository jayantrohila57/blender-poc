"use client"

import { interactionsHandleKey } from "@modules/interactions/utils/interactions-handle-key"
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
      if (event.code !== "KeyE" && event.code !== "KeyF") return
      if (playerIsGameplayInputBlockedFromDocument()) return
      const session = worldPeekGameSession()
      const direction = playerHeldDirection()
      if (!session || !direction) return
      event.preventDefault()
      interactionsHandleKey(
        session,
        frame,
        direction,
        labPeekScenarioCapabilities(),
        event.code
      )
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [frame])

  return null
}
