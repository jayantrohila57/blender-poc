"use client"

import { playerTouchInputClear } from "@modules/player/utils/player-touch-input"
import { useEffect } from "react"

const SCENE_GAME_CANVAS_ROOT_ID = "scene-game-canvas-root"

export function usePlayerTouchInputListeners(): void {
  useEffect(() => {
    function onBlur() {
      playerTouchInputClear()
    }

    function onVisibilityChange() {
      if (document.visibilityState === "hidden") {
        playerTouchInputClear()
      }
    }

    const canvasRoot = document.getElementById(SCENE_GAME_CANVAS_ROOT_ID)

    window.addEventListener("blur", onBlur)
    document.addEventListener("visibilitychange", onVisibilityChange)
    canvasRoot?.addEventListener("blur", onBlur)

    return () => {
      window.removeEventListener("blur", onBlur)
      document.removeEventListener("visibilitychange", onVisibilityChange)
      canvasRoot?.removeEventListener("blur", onBlur)
      playerTouchInputClear()
    }
  }, [])
}
