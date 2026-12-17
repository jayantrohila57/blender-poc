/**
 * `@workspace/three` — shared Three.js stack (three, R3F, Drei).
 */
export const WORKSPACE_THREE_PACKAGE = "@workspace/three" as const

export {
  GameCanvas,
  SCENE_CANVAS_LAYOUT,
  type SceneCanvasError,
  type SceneCanvasViewState,
  SceneGameCanvas,
  SceneGameCanvasSkeleton,
} from "@workspace/three/modules/scene"

export {
  readSceneTheme,
  resolveCssColorVariable,
  resolveThreeColorFromCssVariable,
  SCENE_THEME_CSS_VARIABLES,
  type SceneTheme,
  THEME_SCENE_CSS_VARIABLES,
  type ThemeSceneColors,
  themeReadSceneColors,
  themeResolveCssColorVariable,
  themeResolveThreeColorFromCssVariable,
  useSceneTheme,
  useThemeSceneColors,
} from "@workspace/three/modules/theme"
