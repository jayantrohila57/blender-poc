"use client"

import type { ThemeSceneColors } from "@workspace/three/modules/theme/theme.types"
import { themeReadSceneColors } from "@workspace/three/modules/theme/utils/theme-read-scene-theme"
import { useLayoutEffect, useState } from "react"

const emptyThemeSceneColors: ThemeSceneColors = {
  background: "transparent",
  muted: "transparent",
}

export function useThemeSceneColors(): ThemeSceneColors {
  const [colors, setColors] = useState<ThemeSceneColors>(() =>
    typeof document === "undefined"
      ? emptyThemeSceneColors
      : themeReadSceneColors()
  )

  useLayoutEffect(() => {
    const sync = () => {
      setColors(themeReadSceneColors())
    }

    sync()

    const observer = new MutationObserver(sync)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"],
    })

    const colorSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)")
    colorSchemeQuery.addEventListener("change", sync)

    return () => {
      observer.disconnect()
      colorSchemeQuery.removeEventListener("change", sync)
    }
  }, [])

  return colors
}
