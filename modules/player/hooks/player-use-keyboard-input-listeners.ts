"use client"

import {
  playerKeyboardInputClear,
  playerKeyboardInputHandleKeyDown,
  playerKeyboardInputHandleKeyUp,
} from "@modules/player/utils/player-keyboard-input"
import { useEffect } from "react"

export function usePlayerKeyboardInputListeners(): void {
  useEffect(() => {
    function onBlur() {
      playerKeyboardInputClear()
    }

    function onVisibilityChange() {
      if (document.visibilityState === "hidden") {
        playerKeyboardInputClear()
      }
    }

    const canvasRoot = document.getElementById("scene-game-canvas-root")

    window.addEventListener("keydown", playerKeyboardInputHandleKeyDown)
    window.addEventListener("keyup", playerKeyboardInputHandleKeyUp)
    window.addEventListener("blur", onBlur)
    document.addEventListener("visibilitychange", onVisibilityChange)
    canvasRoot?.addEventListener("blur", onBlur)

    return () => {
      window.removeEventListener("keydown", playerKeyboardInputHandleKeyDown)
      window.removeEventListener("keyup", playerKeyboardInputHandleKeyUp)
      window.removeEventListener("blur", onBlur)
      document.removeEventListener("visibilitychange", onVisibilityChange)
      canvasRoot?.removeEventListener("blur", onBlur)
      playerKeyboardInputClear()
    }
  }, [])
}
