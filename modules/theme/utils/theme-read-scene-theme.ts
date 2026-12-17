import type { ThemeSceneColors } from "@modules/theme/theme.types"
import { THEME_SCENE_CSS_VARIABLES } from "@modules/theme/theme-scene.constants"
import {
  threeResolveCssColorVariable,
  threeResolveCssColorVariableOnBackdrop,
} from "@workspace/three/utils/three-resolve-css-color"

type ThemeRgbaPixel = {
  r: number
  g: number
  b: number
  a: number
}

function themeParseHexPixel(hex: string): ThemeRgbaPixel {
  const value = hex.replace("#", "")
  return {
    a: 255,
    b: Number.parseInt(value.slice(4, 6), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    r: Number.parseInt(value.slice(0, 2), 16),
  }
}

export function themeReadSceneColors(): ThemeSceneColors {
  const background = threeResolveCssColorVariable(
    THEME_SCENE_CSS_VARIABLES.background
  )

  if (background === "transparent") {
    return {
      background: "transparent",
      border: "transparent",
      muted: "transparent",
      primary: "transparent",
    }
  }

  const backgroundPixel = themeParseHexPixel(background)
  const muted = threeResolveCssColorVariableOnBackdrop(
    THEME_SCENE_CSS_VARIABLES.muted,
    backgroundPixel
  )
  const mutedPixel =
    muted === "transparent" ? backgroundPixel : themeParseHexPixel(muted)

  return {
    background,
    border: threeResolveCssColorVariableOnBackdrop(
      THEME_SCENE_CSS_VARIABLES.border,
      mutedPixel
    ),
    muted,
    primary: threeResolveCssColorVariableOnBackdrop(
      THEME_SCENE_CSS_VARIABLES.primary,
      backgroundPixel
    ),
  }
}
