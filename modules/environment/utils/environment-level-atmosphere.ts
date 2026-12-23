import type { GameEnvironmentTokens } from "@modules/environment/environment.types"
import type { EnvironmentBiomeId } from "@modules/environment/environment-biome-id.types"
import type { EnvironmentDecorationPlacement } from "@modules/environment/environment-decoration-registry"
import { create } from "zustand"

/** Scene atmosphere is selected by the mounted level, never by app theme. */
type Atmosphere = Readonly<{
  tokens: Partial<GameEnvironmentTokens>
  maxPixelRatio?: number
}>
export const ENVIRONMENT_LEVEL_ATMOSPHERES: Partial<
  Record<EnvironmentBiomeId, Atmosphere>
> = {
  caves: {
    maxPixelRatio: 1,
    tokens: {
      canvasBackground: "#080a0e",
      ambientLight: "#b1b8c4",
      ambientLightIntensity: 0.67,
      directionalLight: "#b4bfce",
      directionalLightIntensity: 0.66,
      fog: "#0a0b10",
      fogDensity: 0.006,
      grid: "transparent",
      selection: "#aacde4",
    },
  },
}
/** Fixed ceiling aperture, in game metres. The beam ends at the registered ground tile. */
export type EnvironmentLightShaft = Readonly<{
  id: string
  tile: Readonly<{ tileX: number; tileZ: number }>
  height: number
  offset: readonly [number, number]
  radius: number
  color: string
  intensity: number
}>
export const useEnvironmentLevelBiome = create<{
  biome: EnvironmentBiomeId | null
  decorations: readonly EnvironmentDecorationPlacement[]
  lightShafts: readonly EnvironmentLightShaft[]
}>(() => ({ biome: null, decorations: [], lightShafts: [] }))
export function environmentSetLevelBiome(
  biome: EnvironmentBiomeId | null,
  decorations: readonly EnvironmentDecorationPlacement[] = [],
  lightShafts: readonly EnvironmentLightShaft[] = []
) {
  useEnvironmentLevelBiome.setState({ biome, decorations, lightShafts })
}
export function environmentGetLevelAtmosphere(
  biome: EnvironmentBiomeId | null
) {
  return biome ? ENVIRONMENT_LEVEL_ATMOSPHERES[biome] : undefined
}
