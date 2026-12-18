"use client"

import {
  playerInputDeviceGetSnapshot,
  playerInputDeviceServerSnapshot,
  playerInputDeviceSubscribe,
} from "@modules/player/utils/player-input-device"
import { useSyncExternalStore } from "react"

export function usePlayerInputDeviceSnapshot() {
  return useSyncExternalStore(
    playerInputDeviceSubscribe,
    playerInputDeviceGetSnapshot,
    () => playerInputDeviceServerSnapshot
  )
}
