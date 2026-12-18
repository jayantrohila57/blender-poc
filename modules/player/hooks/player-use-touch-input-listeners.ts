"use client"

import { PLAYER_INPUT_E2E_ENABLED } from "@modules/player/player-input-e2e.constants"
import {
  playerTouchInputClear,
  playerTouchInputE2ePress,
} from "@modules/player/utils/player-touch-input"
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
    if (PLAYER_INPUT_E2E_ENABLED) {
      window.__PLAYER_TOUCH_E2E_PRESS__ = playerTouchInputE2ePress
    }

    return () => {
      if (PLAYER_INPUT_E2E_ENABLED) {
        delete window.__PLAYER_TOUCH_E2E_PRESS__
      }
      window.removeEventListener("blur", onBlur)
      document.removeEventListener("visibilitychange", onVisibilityChange)
      canvasRoot?.removeEventListener("blur", onBlur)
      playerTouchInputClear()
    }
  }, [])
}