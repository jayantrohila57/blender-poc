"use client"

import type { MapUiPreferences } from "@modules/map/map-ui-preferences.constants"
import {
  mapUiPreferencesGetSnapshot,
  mapUiPreferencesLoadFromStorage,
  mapUiPreferencesServerSnapshot,
  mapUiPreferencesSubscribe,
} from "@modules/map/utils/map-ui-preferences"
import { useEffect, useSyncExternalStore } from "react"

export function useMapUiPreferences(): MapUiPreferences {
  useEffect(() => {
    mapUiPreferencesLoadFromStorage()
  }, [])

  return useSyncExternalStore(
    mapUiPreferencesSubscribe,
    mapUiPreferencesGetSnapshot,
    () => mapUiPreferencesServerSnapshot
  )
}
