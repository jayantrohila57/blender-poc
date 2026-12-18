import type { EnvironmentProfileDefinition } from "@modules/environment/environment.types"
import { ENVIRONMENT_GAME_CSS_VAR } from "@modules/environment/environment-game-css.constants"

/** Minimal fixed daytime profile — independent of application light/dark mode. */
export const ENVIRONMENT_DAYTIME_DEFAULT: EnvironmentProfileDefinition = {
  id: "daytime-default",
  label: "Daytime",
  tokens: {
    canvasBackground: "#09090b",
    ambientLight: "#d4d4d8",
    ambientLightIntensity: "0.45",
    directionalLight: "#ffffff",
    directionalLightIntensity: "0.95",
    fog: "#09090b",
    fogDensity: "0",
    grid: "#3f3f46",
    selection: "#f5d547",
  },
}

export const ENVIRONMENT_DAYTIME_DEFAULT_CSS: Record<string, string> = {
  [ENVIRONMENT_GAME_CSS_VAR.canvasBackground]:
    ENVIRONMENT_DAYTIME_DEFAULT.tokens.canvasBackground,
  [ENVIRONMENT_GAME_CSS_VAR.ambientLight]:
    ENVIRONMENT_DAYTIME_DEFAULT.tokens.ambientLight,
  [ENVIRONMENT_GAME_CSS_VAR.ambientLightIntensity]:
    ENVIRONMENT_DAYTIME_DEFAULT.tokens.ambientLightIntensity,
  [ENVIRONMENT_GAME_CSS_VAR.directionalLight]:
    ENVIRONMENT_DAYTIME_DEFAULT.tokens.directionalLight,
  [ENVIRONMENT_GAME_CSS_VAR.directionalLightIntensity]:
    ENVIRONMENT_DAYTIME_DEFAULT.tokens.directionalLightIntensity,
  [ENVIRONMENT_GAME_CSS_VAR.fog]: ENVIRONMENT_DAYTIME_DEFAULT.tokens.fog,
  [ENVIRONMENT_GAME_CSS_VAR.fogDensity]:
    ENVIRONMENT_DAYTIME_DEFAULT.tokens.fogDensity,
  [ENVIRONMENT_GAME_CSS_VAR.grid]: ENVIRONMENT_DAYTIME_DEFAULT.tokens.grid,
  [ENVIRONMENT_GAME_CSS_VAR.selection]:
    ENVIRONMENT_DAYTIME_DEFAULT.tokens.selection,
}
