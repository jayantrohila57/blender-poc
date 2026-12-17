import { THEME_SCENE_CSS_VARIABLES } from "@workspace/three/modules/theme/theme.constants"
import type { ThemeSceneColors } from "@workspace/three/modules/theme/theme.types"
import { themeResolveCssColorVariable } from "@workspace/three/modules/theme/utils/theme-resolve-css-color"

export function themeReadSceneColors(): ThemeSceneColors {
  return {
    background: themeResolveCssColorVariable(
      THEME_SCENE_CSS_VARIABLES.background
    ),
    border: themeResolveCssColorVariable(THEME_SCENE_CSS_VARIABLES.border),
    muted: themeResolveCssColorVariable(THEME_SCENE_CSS_VARIABLES.muted),
    primary: themeResolveCssColorVariable(THEME_SCENE_CSS_VARIABLES.primary),
  }
}
