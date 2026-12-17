"use client"

import {
  readSceneTheme,
  type SceneTheme,
} from "@workspace/three/lib/theme/read-scene-theme"
import { useLayoutEffect, useState } from "react"

const emptySceneTheme: SceneTheme = {
  background: "transparent",
  muted: "transparent",
}

/**
 * Keeps scene colours aligned with `:root` / `.dark` CSS variables without remounting R3F.
 */
export function useSceneTheme(): SceneTheme {
  const [theme, setTheme] = useState<SceneTheme>(() =>
    typeof document === "undefined" ? emptySceneTheme : readSceneTheme()
  )

  useLayoutEffect(() => {
    const sync = () => {
      setTheme(readSceneTheme())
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

  return theme
}
