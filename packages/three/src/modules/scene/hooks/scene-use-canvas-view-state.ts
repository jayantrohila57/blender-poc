"use client"

import { useSceneCanvasStoreThemeSync } from "@workspace/three/modules/scene/hooks/scene-use-canvas-store-sync"
import type { SceneCanvasViewState } from "@workspace/three/modules/scene/scene.types"
import { useSceneCanvasStore } from "@workspace/three/modules/scene/stores/scene-canvas-store"

export function useSceneCanvasViewState(): SceneCanvasViewState {
  useSceneCanvasStoreThemeSync()
  return useSceneCanvasStore((state) => state.viewState)
}
