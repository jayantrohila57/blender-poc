"use client"

import { useSceneCanvasStore } from "@workspace/three/modules/scene/stores/scene-canvas-store"
import { useTheme } from "next-themes"
import { useEffect } from "react"

export function ThemeSceneCanvasSync() {
  const { resolvedTheme } = useTheme()
  const syncThemeFromDocument = useSceneCanvasStore(
    (state) => state.syncThemeFromDocument
  )

  useEffect(() => {
    syncThemeFromDocument()
  }, [resolvedTheme, syncThemeFromDocument])

  return null
}
