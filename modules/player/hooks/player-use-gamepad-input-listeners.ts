"use client"

import {
  playerGamepadInputClear,
  playerGamepadInputHandleDisconnect,
  playerGamepadInputPoll,
} from "@modules/player/utils/player-gamepad-input"
import { useEffect } from "react"

export function usePlayerGamepadInputListeners(): void {
  useEffect(() => {
    let frameId = 0

    function tick() {
      playerGamepadInputPoll(() => navigator.getGamepads())
      frameId = requestAnimationFrame(tick)
    }

    function onBlur() {
      playerGamepadInputClear()
    }

    function onVisibilityChange() {
      if (document.visibilityState === "hidden") {
        playerGamepadInputClear()
      }
    }

    function onGamepadConnected() {
      playerGamepadInputPoll(() => navigator.getGamepads())
    }

    function onGamepadDisconnected(event: GamepadEvent) {
      playerGamepadInputHandleDisconnect(event.gamepad.index)
    }

    frameId = requestAnimationFrame(tick)
    window.addEventListener("blur", onBlur)
    document.addEventListener("visibilitychange", onVisibilityChange)
    window.addEventListener("gamepadconnected", onGamepadConnected)
    window.addEventListener("gamepaddisconnected", onGamepadDisconnected)

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener("blur", onBlur)
      document.removeEventListener("visibilitychange", onVisibilityChange)
      window.removeEventListener("gamepadconnected", onGamepadConnected)
      window.removeEventListener("gamepaddisconnected", onGamepadDisconnected)
      playerGamepadInputClear()
    }
  }, [])
}