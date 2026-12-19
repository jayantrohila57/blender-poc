"use client"

import { useMapManager } from "@modules/map/stores/map-manager-context"
import {
  worldPeekGameSession,
  worldSubscribeActiveGameSession,
} from "@modules/world"
import { useEffect } from "react"

export function useMapSessionSync(): void {
  const manager = useMapManager()

  useEffect(() => {
    manager.bindSession(worldPeekGameSession())
    return worldSubscribeActiveGameSession((session) => {
      manager.bindSession(session)
    })
  }, [manager])
}
