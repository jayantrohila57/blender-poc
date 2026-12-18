import type { GameEnvironmentTokens } from "@modules/environment/environment.types"
import type {
  EnvironmentLightingConfiguration,
  ResolvedEnvironmentLighting,
} from "@modules/environment/environment-lighting.types"
import { ENVIRONMENT_LIGHTING_DAYTIME_DEFAULT } from "@modules/environment/environment-lighting-default.constants"

export function environmentResolveLighting(
  tokens: GameEnvironmentTokens,
  configuration: EnvironmentLightingConfiguration = ENVIRONMENT_LIGHTING_DAYTIME_DEFAULT
): ResolvedEnvironmentLighting {
  return {
    ambient: {
      enabled: configuration.ambient.enabled,
      color: tokens.ambientLight,
      intensity: tokens.ambientLightIntensity,
    },
    directional: {
      enabled: configuration.directional.enabled,
      color: tokens.directionalLight,
      intensity: tokens.directionalLightIntensity,
      position: configuration.directional.position,
      castShadow: configuration.directional.castShadow,
      shadowMapSize: configuration.directional.shadowMapSize,
      shadowCameraSize: configuration.directional.shadowCameraSize,
    },
    fog: {
      enabled: tokens.fogDensity > 0,
      color: tokens.fog,
      density: tokens.fogDensity,
    },
  }
}
