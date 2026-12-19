"use client"

import { useMapPlayerTracking } from "@modules/map/hooks/map-use-player-tracking"
import type { MapCameraViewportHint } from "@modules/map/map.types"
import {
  mapDefaultCameraViewportAspect,
  mapDeriveCameraViewportHint,
} from "@modules/map/utils/map-camera-viewport"
import { useSceneViewStore } from "@modules/scene/stores/scene-view-store"
import { useMemo } from "react"

export function useMapCameraViewport(): MapCameraViewportHint {
  const viewZoom = useSceneViewStore((state) => state.viewZoom)
  const player = useMapPlayerTracking()

  return useMemo(() => {
    if (!player) return null
    return mapDeriveCameraViewportHint({
      focusWorld: player.worldPosition,
      viewZoom,
      aspect: mapDefaultCameraViewportAspect(),
    })
  }, [player, viewZoom])
}
