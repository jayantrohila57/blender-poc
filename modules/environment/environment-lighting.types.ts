/** Non-colour lighting rig (colours come from `GameEnvironmentTokens`). */
export type EnvironmentLightingConfiguration = {
  ambient: {
    enabled: boolean
  }
  directional: {
    enabled: boolean
    /** World-space position; light shines toward the origin offset by profile. */
    position: readonly [number, number, number]
    castShadow: boolean
    shadowMapSize: number
    /** Orthographic shadow frustum half-extent in world metres. */
    shadowCameraSize: number
  }
}

export type ResolvedEnvironmentLighting = {
  ambient: {
    enabled: boolean
    color: string
    intensity: number
  }
  directional: {
    enabled: boolean
    color: string
    intensity: number
    position: readonly [number, number, number]
    castShadow: boolean
    shadowMapSize: number
    shadowCameraSize: number
  }
  fog: {
    enabled: boolean
    color: string
    density: number
  }
}
