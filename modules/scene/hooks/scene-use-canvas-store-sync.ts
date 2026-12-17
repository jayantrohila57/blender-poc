"use client"

import type { SceneCanvasPlacement } from "@modules/scene/scene.types"
import { useSceneCanvasStore } from "@modules/scene/stores/scene-canvas-store"
import { sceneSubscribeThemeSync } from "@modules/scene/utils/scene-subscribe-theme-sync"
import { useEffect } from "react"

export function useSceneCanvasStoreThemeSync() {
  const syncThemeFromDocument = useSceneCanvasStore(
    (state) => state.syncThemeFromDocument
  )

  useEffect(() => {
    return sceneSubscribeThemeSync(syncThemeFromDocument)
  }, [syncThemeFromDocument])
}

export function useSceneCanvasStorePlacement(placement: SceneCanvasPlacement) {
  const setPlacement = useSceneCanvasStore((state) => state.setPlacement)

  useEffect(() => {
    setPlacement(placement)
  }, [placement, setPlacement])
}
