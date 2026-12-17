import { resolveCssColorVariable } from "@workspace/three/lib/theme/resolve-css-color"

export const SCENE_THEME_CSS_VARIABLES = {
  background: "--background",
  muted: "--muted",
} as const

export type SceneTheme = {
  background: string
  muted: string
}

export function readSceneTheme(): SceneTheme {
  return {
    background: resolveCssColorVariable(SCENE_THEME_CSS_VARIABLES.background),
    muted: resolveCssColorVariable(SCENE_THEME_CSS_VARIABLES.muted),
  }
}
