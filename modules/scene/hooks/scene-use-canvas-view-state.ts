"use client"

import { useSceneCanvasStoreClientReady } from "@modules/scene/hooks/scene-use-canvas-store-sync"
import type { SceneCanvasViewState } from "@modules/scene/scene.types"
import { useSceneCanvasStore } from "@modules/scene/stores/scene-canvas-store"

export function useSceneCanvasViewState(): SceneCanvasViewState {
  useSceneCanvasStoreClientReady()
  return useSceneCanvasStore((state) => state.viewState)
}
