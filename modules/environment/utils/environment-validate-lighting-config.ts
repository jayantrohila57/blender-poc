import type { EnvironmentLightingConfiguration } from "@modules/environment/environment-lighting.types"

export function environmentValidateLightingConfiguration(
  config: EnvironmentLightingConfiguration
): void {
  const { directional } = config
  if (directional.shadowMapSize < 256) {
    throw new Error("Directional shadowMapSize must be at least 256.")
  }
  if (directional.shadowCameraSize <= 0) {
    throw new Error("Directional shadowCameraSize must be positive.")
  }
  for (const axis of directional.position) {
    if (!Number.isFinite(axis)) {
      throw new Error("Directional position must be finite.")
    }
  }
}
