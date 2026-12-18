import type { EnvironmentLightingConfiguration } from "@modules/environment/environment-lighting.types"
import { environmentValidateLightingConfiguration } from "@modules/environment/utils/environment-validate-lighting-config"

export const ENVIRONMENT_LIGHTING_DAYTIME_DEFAULT = {
  ambient: {
    enabled: true,
  },
  directional: {
    enabled: true,
    position: [12, 18, 8] as const,
    castShadow: false,
    shadowMapSize: 1024,
    shadowCameraSize: 28,
  },
} as const satisfies EnvironmentLightingConfiguration

environmentValidateLightingConfiguration(ENVIRONMENT_LIGHTING_DAYTIME_DEFAULT)
