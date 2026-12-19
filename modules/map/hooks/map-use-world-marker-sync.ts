"use client"

import { useMapManager } from "@modules/map/stores/map-manager-context"
import { mapSyncWorldMarkersFromSession } from "@modules/map/utils/map-sync-world-markers"
import {
  worldPeekGameSession,
  worldSubscribeActiveGameSession,
} from "@modules/world"
import { useEffect } from "react"

export function useMapWorldMarkerSync(): void {
  const manager = useMapManager()

  useEffect(() => {
    let volumeUnsubscribe: (() => void) | null = null

    function bindVolume(session: ReturnType<typeof worldPeekGameSession>) {
      volumeUnsubscribe?.()
      volumeUnsubscribe =
        session?.volume.subscribe(() => {
          mapSyncWorldMarkersFromSession(manager, worldPeekGameSession())
        }) ?? null
    }

    function sync() {
      const session = worldPeekGameSession()
      mapSyncWorldMarkersFromSession(manager, session)
      bindVolume(session)
    }

    sync()
    const unsubSession = worldSubscribeActiveGameSession((session) => {
      mapSyncWorldMarkersFromSession(manager, session)
      bindVolume(session)
    })
    return () => {
      unsubSession()
      volumeUnsubscribe?.()
    }
  }, [manager])
}
