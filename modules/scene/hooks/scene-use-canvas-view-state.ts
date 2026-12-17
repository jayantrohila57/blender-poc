"use client"

import { useSceneCanvasStoreThemeSync } from "@modules/scene/hooks/scene-use-canvas-store-sync"
import type { SceneCanvasViewState } from "@modules/scene/scene.types"
import { useSceneCanvasStore } from "@modules/scene/stores/scene-canvas-store"

export function useSceneCanvasViewState(): SceneCanvasViewState {
  useSceneCanvasStoreThemeSync()
  return useSceneCanvasStore((state) => state.viewState)
}
