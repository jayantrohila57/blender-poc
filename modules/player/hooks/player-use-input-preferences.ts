"use client"

import type { PlayerInputPreferences } from "@modules/player/player-input-preferences.types"
import {
  playerInputPreferencesGetSnapshot,
  playerInputPreferencesLoadFromStorage,
  playerInputPreferencesServerSnapshot,
  playerInputPreferencesSubscribe,
} from "@modules/player/utils/player-input-preferences"
import { useEffect, useSyncExternalStore } from "react"

export function usePlayerInputPreferences(): PlayerInputPreferences {
  useEffect(() => {
    playerInputPreferencesLoadFromStorage()
  }, [])

  return useSyncExternalStore(
    playerInputPreferencesSubscribe,
    playerInputPreferencesGetSnapshot,
    () => playerInputPreferencesServerSnapshot
  )
}
