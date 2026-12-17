"use client"

import { useSceneCanvasStoreThemeSync } from "@modules/scene/hooks/scene-use-canvas-store-sync"
import { useSceneCanvasStore } from "@modules/scene/stores/scene-canvas-store"
import type { ThemeSceneColors } from "@modules/theme/theme.types"

export function useThemeSceneColors(): ThemeSceneColors {
  useSceneCanvasStoreThemeSync()
  return useSceneCanvasStore((state) => state.theme)
}
