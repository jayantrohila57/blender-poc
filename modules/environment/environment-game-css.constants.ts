/** Namespaced CSS custom properties for the game canvas (not tied to app `.dark`). */
export const ENVIRONMENT_GAME_CSS_VAR = {
  canvasBackground: "--game-canvas-background",
  ambientLight: "--game-ambient-light",
  ambientLightIntensity: "--game-ambient-light-intensity",
  directionalLight: "--game-directional-light",
  directionalLightIntensity: "--game-directional-light-intensity",
  fog: "--game-fog",
  fogDensity: "--game-fog-density",
  grid: "--game-grid",
  selection: "--game-selection",
} as const

export type EnvironmentGameCssVarKey = keyof typeof ENVIRONMENT_GAME_CSS_VAR
