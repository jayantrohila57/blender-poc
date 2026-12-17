"use client"

import type { SceneCanvasViewState } from "@workspace/three/modules/scene/scene.types"
import { sceneDeriveCanvasViewState } from "@workspace/three/modules/scene/utils/scene-derive-canvas-view-state"
import { useThemeSceneColors } from "@workspace/three/modules/theme/hooks/theme-use-scene-theme"
import { useMemo } from "react"

export function useSceneCanvasViewState(): SceneCanvasViewState {
  const theme = useThemeSceneColors()

  return useMemo(() => sceneDeriveCanvasViewState(theme), [theme])
}
