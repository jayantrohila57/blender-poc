import type { EnvironmentGameCssVarKey } from "@modules/environment/environment-game-css.constants"

/** Resolved game environment colours and scalar tuning read from `--game-*` tokens. */
export type GameEnvironmentTokens = {
  canvasBackground: string
  ambientLight: string
  ambientLightIntensity: number
  directionalLight: string
  directionalLightIntensity: number
  fog: string
  fogDensity: number
  grid: string
  selection: string
}

/** Active profile id (daytime default today; weather/season/biome later). */
export type EnvironmentProfileId = "daytime-default"

/** Optional modifiers composed onto a base profile in future systems. */
export type EnvironmentModifierId =
  | "time-of-day"
  | "weather"
  | "season"
  | "biome"

export type EnvironmentProfileDefinition = {
  id: EnvironmentProfileId
  label: string
  tokens: Record<EnvironmentGameCssVarKey, string>
}

export type EnvironmentComposeInput = {
  profileId: EnvironmentProfileId
  /** Reserved for stacked modifiers; unused until dynamic atmosphere ships. */
  modifierIds?: readonly EnvironmentModifierId[]
}