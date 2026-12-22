import type { GameEnvironmentTokens } from "@modules/environment/environment.types"
import type { EnvironmentBiomeId } from "@modules/environment/environment-biome-id.types"
import type { EnvironmentDecorationPlacement } from "@modules/environment/environment-decoration-registry"
import { create } from "zustand"

/** Scene atmosphere is selected by the mounted level, never by app theme. */
type Atmosphere = Readonly<{
  tokens: Partial<GameEnvironmentTokens>
  maxPixelRatio?: number
  playerLight?: Readonly<{ color: string; intensity: number; distance: number }>
}>
export const ENVIRONMENT_LEVEL_ATMOSPHERES: Partial<
  Record<EnvironmentBiomeId, Atmosphere>
> = {
  caves: {
    maxPixelRatio: 1,
    tokens: {
      canvasBackground: "#080b11",
      ambientLight: "#9eaccd",
      ambientLightIntensity: 0.46,
      directionalLight: "#d3dcf4",
      directionalLightIntensity: 0.68,
      fog: "#080b11",
      fogDensity: 0.009,
      grid: "transparent",
      selection: "#aacde4",
    },
    playerLight: { color: "#e0e9ff", intensity: 20, distance: 12 },
  },
}
export const useEnvironmentLevelBiome = create<{
  biome: EnvironmentBiomeId | null
  decorations: readonly EnvironmentDecorationPlacement[]
}>(() => ({ biome: null, decorations: [] }))
export function environmentSetLevelBiome(
  biome: EnvironmentBiomeId | null,
  decorations: readonly EnvironmentDecorationPlacement[] = []
) {
  useEnvironmentLevelBiome.setState({ biome, decorations })
}
export function environmentGetLevelAtmosphere(
  biome: EnvironmentBiomeId | null
) {
  return biome ? ENVIRONMENT_LEVEL_ATMOSPHERES[biome] : undefined
}
