import { THEME_SCENE_CSS_VARIABLES } from "@workspace/three/modules/theme/theme.constants"
import type { ThemeSceneColors } from "@workspace/three/modules/theme/theme.types"
import {
  themeResolveCssColorVariable,
  themeResolveCssColorVariableOnBackdrop,
} from "@workspace/three/modules/theme/utils/theme-resolve-css-color"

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
  const background = themeResolveCssColorVariable(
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
  const muted = themeResolveCssColorVariableOnBackdrop(
    THEME_SCENE_CSS_VARIABLES.muted,
    backgroundPixel
  )
  const mutedPixel =
    muted === "transparent" ? backgroundPixel : themeParseHexPixel(muted)

  return {
    background,
    border: themeResolveCssColorVariableOnBackdrop(
      THEME_SCENE_CSS_VARIABLES.border,
      mutedPixel
    ),
    muted,
    primary: themeResolveCssColorVariableOnBackdrop(
      THEME_SCENE_CSS_VARIABLES.primary,
      backgroundPixel
    ),
  }
}
