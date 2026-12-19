"use client"

import { useMapSessionSync } from "@modules/map/hooks/map-use-session-sync"
import { useMapWorldMarkerSync } from "@modules/map/hooks/map-use-world-marker-sync"
import { mapUiPreferencesLoadFromStorage } from "@modules/map/utils/map-ui-preferences"
import type { ReactNode } from "react"
import { useEffect } from "react"

type MapGameplayViewportShellProps = Readonly<{
  children: ReactNode
}>

/** Binds map state to the active world session (markers, terrain cache). */
export function MapGameplayViewportShell({
  children,
}: MapGameplayViewportShellProps) {
  useMapSessionSync()
  useMapWorldMarkerSync()

  useEffect(() => {
    mapUiPreferencesLoadFromStorage()
  }, [])

  return children
}
