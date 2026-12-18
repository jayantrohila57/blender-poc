"use client"

import type { SceneCanvasPlacement } from "@modules/scene/scene.types"
import { useSceneCanvasStore } from "@modules/scene/stores/scene-canvas-store"
import { useEffect } from "react"

export function useSceneCanvasStoreClientReady() {
  const markClientReady = useSceneCanvasStore((state) => state.markClientReady)

  useEffect(() => {
    markClientReady()
  }, [markClientReady])
}

export function useSceneCanvasStorePlacement(placement: SceneCanvasPlacement) {
  const setPlacement = useSceneCanvasStore((state) => state.setPlacement)

  useEffect(() => {
    setPlacement(placement)
  }, [placement, setPlacement])
}
