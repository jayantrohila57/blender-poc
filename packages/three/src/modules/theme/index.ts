export {
  useThemeSceneColors,
  /** @deprecated Use `useThemeSceneColors` */
  useThemeSceneColors as useSceneTheme,
} from "@workspace/three/modules/theme/hooks/theme-use-scene-theme"

export {
  THEME_SCENE_CSS_VARIABLES,
  /** @deprecated Use `THEME_SCENE_CSS_VARIABLES` */
  THEME_SCENE_CSS_VARIABLES as SCENE_THEME_CSS_VARIABLES,
} from "@workspace/three/modules/theme/theme.constants"
export type {
  ThemeSceneColors,
  /** @deprecated Use `ThemeSceneColors` */
  ThemeSceneColors as SceneTheme,
} from "@workspace/three/modules/theme/theme.types"
export {
  themeReadSceneColors,
  /** @deprecated Use `themeReadSceneColors` */
  themeReadSceneColors as readSceneTheme,
} from "@workspace/three/modules/theme/utils/theme-read-scene-theme"
export {
  themeResolveCssColorVariable,
  /** @deprecated Use `themeResolveCssColorVariable` */
  themeResolveCssColorVariable as resolveCssColorVariable,
  themeResolveCssColorVariableOnBackdrop,
  themeResolveThreeColorFromCssVariable,
  /** @deprecated Use `themeResolveThreeColorFromCssVariable` */
  themeResolveThreeColorFromCssVariable as resolveThreeColorFromCssVariable,
} from "@workspace/three/modules/theme/utils/theme-resolve-css-color"
