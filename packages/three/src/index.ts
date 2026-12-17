/**
 * `@workspace/three` — shared Three.js stack (three, R3F, Drei).
 * Scene components and loaders are added in later phases.
 */
export const WORKSPACE_THREE_PACKAGE = "@workspace/three" as const

export { GameCanvas } from "@workspace/three/components/game-canvas"
export {
  readSceneTheme,
  resolveCssColorVariable,
  resolveThreeColorFromCssVariable,
  SCENE_THEME_CSS_VARIABLES,
  type SceneTheme,
  useSceneTheme,
} from "@workspace/three/lib/theme"
