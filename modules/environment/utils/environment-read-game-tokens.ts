import { ENVIRONMENT_GAME_CSS_VAR } from "@modules/environment/environment-game-css.constants"
import { ENVIRONMENT_DAYTIME_DEFAULT } from "@modules/environment/environment-daytime-default.constants"
import type { GameEnvironmentTokens } from "@modules/environment/environment.types"
import { threeResolveCssColorVariable } from "@workspace/three/utils/three-resolve-css-color"

function environmentReadCssVar(name: string, fallback: string): string {
  if (typeof document === "undefined") {
    return fallback
  }

  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return value.length > 0 ? value : fallback
}

function environmentReadNumberVar(name: string, fallback: number): number {
  const raw = environmentReadCssVar(name, String(fallback))
  const parsed = Number.parseFloat(raw)
  return Number.isFinite(parsed) ? parsed : fallback
}

function environmentResolveColorVar(
  cssVar: string,
  fallbackHex: string
): string {
  if (typeof document === "undefined") {
    return fallbackHex
  }

  const resolved = threeResolveCssColorVariable(cssVar)
  return resolved === "transparent" ? fallbackHex : resolved
}

/** Read `--game-*` tokens from the document (falls back to daytime defaults). */
export function environmentReadGameTokensFromDocument(): GameEnvironmentTokens {
  const defaults = ENVIRONMENT_DAYTIME_DEFAULT.tokens

  return {
    canvasBackground: environmentResolveColorVar(
      ENVIRONMENT_GAME_CSS_VAR.canvasBackground,
      defaults.canvasBackground
    ),
    ambientLight: environmentResolveColorVar(
      ENVIRONMENT_GAME_CSS_VAR.ambientLight,
      defaults.ambientLight
    ),
    ambientLightIntensity: environmentReadNumberVar(
      ENVIRONMENT_GAME_CSS_VAR.ambientLightIntensity,
      Number.parseFloat(defaults.ambientLightIntensity)
    ),
    directionalLight: environmentResolveColorVar(
      ENVIRONMENT_GAME_CSS_VAR.directionalLight,
      defaults.directionalLight
    ),
    directionalLightIntensity: environmentReadNumberVar(
      ENVIRONMENT_GAME_CSS_VAR.directionalLightIntensity,
      Number.parseFloat(defaults.directionalLightIntensity)
    ),
    fog: environmentResolveColorVar(
      ENVIRONMENT_GAME_CSS_VAR.fog,
      defaults.fog
    ),
    fogDensity: environmentReadNumberVar(
      ENVIRONMENT_GAME_CSS_VAR.fogDensity,
      Number.parseFloat(defaults.fogDensity)
    ),
    grid: environmentResolveColorVar(
      ENVIRONMENT_GAME_CSS_VAR.grid,
      defaults.grid
    ),
    selection: environmentResolveColorVar(
      ENVIRONMENT_GAME_CSS_VAR.selection,
      defaults.selection
    ),
  }
}