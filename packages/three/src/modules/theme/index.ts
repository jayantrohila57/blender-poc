import { useThemeSceneColors } from "@workspace/three/modules/theme/hooks/theme-use-scene-theme"
import { THEME_SCENE_CSS_VARIABLES } from "@workspace/three/modules/theme/theme.constants"
import { themeReadSceneColors } from "@workspace/three/modules/theme/utils/theme-read-scene-theme"
import {
  themeResolveCssColorVariable,
  themeResolveThreeColorFromCssVariable,
} from "@workspace/three/modules/theme/utils/theme-resolve-css-color"

/** @deprecated Use `ThemeSceneColors` */
export type {
  ThemeSceneColors,
  ThemeSceneColors as SceneTheme,
} from "@workspace/three/modules/theme/theme.types"
export {
  THEME_SCENE_CSS_VARIABLES,
  themeReadSceneColors,
  themeResolveCssColorVariable,
  themeResolveThreeColorFromCssVariable,
  useThemeSceneColors,
}
/** @deprecated Use `THEME_SCENE_CSS_VARIABLES` */
export const SCENE_THEME_CSS_VARIABLES = THEME_SCENE_CSS_VARIABLES
/** @deprecated Use `themeReadSceneColors` */
export const readSceneTheme = themeReadSceneColors
/** @deprecated Use `themeResolveCssColorVariable` */
export const resolveCssColorVariable = themeResolveCssColorVariable
/** @deprecated Use `themeResolveThreeColorFromCssVariable` */
export const resolveThreeColorFromCssVariable =
  themeResolveThreeColorFromCssVariable
/** @deprecated Use `useThemeSceneColors` */
export const useSceneTheme = useThemeSceneColors
