"use client"

import { useSceneCanvasStoreThemeSync } from "@workspace/three/modules/scene/hooks/scene-use-canvas-store-sync"
import { useSceneCanvasStore } from "@workspace/three/modules/scene/stores/scene-canvas-store"
import type { ThemeSceneColors } from "@workspace/three/modules/theme/theme.types"

export function useThemeSceneColors(): ThemeSceneColors {
  useSceneCanvasStoreThemeSync()
  return useSceneCanvasStore((state) => state.theme)
}
