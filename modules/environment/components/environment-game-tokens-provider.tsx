"use client"

import { environmentApplyGameCssVars } from "@modules/environment/utils/environment-apply-game-css-vars"
import { useEffect } from "react"

/** Ensures `--game-*` variables exist on `documentElement` (theme-independent). */
export function EnvironmentGameTokensProvider() {
  useEffect(() => {
    environmentApplyGameCssVars(document.documentElement)
  }, [])

  return null
}
