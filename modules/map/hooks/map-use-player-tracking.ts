"use client"

import type { MapPlayerTracking } from "@modules/map/map.types"
import { mapResolvePlayerYaw } from "@modules/map/utils/map-player-yaw"
import { usePlayerStore } from "@modules/player"
import { useMemo } from "react"

export function useMapPlayerTracking(): MapPlayerTracking | null {
  const tile = usePlayerStore((state) => state.tilePosition)
  const position = usePlayerStore((state) => state.position)
  const orientation = usePlayerStore((state) => state.orientationQuaternion)
  const motion = usePlayerStore((state) => state.motion)

  return useMemo(
    () => ({
      tile,
      worldPosition: position,
      yawRadians: mapResolvePlayerYaw(orientation, motion),
    }),
    [motion, orientation, position, tile]
  )
}
