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

    window.addEventListener("keydown", playerKeyboardInputHandleKeyDown)
    window.addEventListener("keyup", playerKeyboardInputHandleKeyUp)
    window.addEventListener("blur", onBlur)

    return () => {
      window.removeEventListener("keydown", playerKeyboardInputHandleKeyDown)
      window.removeEventListener("keyup", playerKeyboardInputHandleKeyUp)
      window.removeEventListener("blur", onBlur)
      playerKeyboardInputClear()
    }
  }, [])
}
