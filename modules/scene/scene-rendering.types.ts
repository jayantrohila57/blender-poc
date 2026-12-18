export type SceneToneMappingMode = "none" | "aces-filmic"

export type SceneRenderingQuality = "low" | "medium" | "high"

export type SceneRenderingConfiguration = {
  antialias: boolean
  toneMapping: {
    enabled: boolean
    mode: SceneToneMappingMode
    exposure: number
  }
  depthOfField: {
    enabled: boolean
    /** 0 = focus on viewport tracking target (player). */
    focusDistanceMeters: number
    focalLengthMm: number
    bokehScale: number
    /** Playfield + player kept sharp inside this radius when DOF is enabled. */
    playableSharpRadiusMeters: number
  }
  bloom: {
    enabled: boolean
    intensity: number
    threshold: number
  }
  ambientOcclusion: {
    enabled: boolean
    intensity: number
  }
  quality: SceneRenderingQuality
  /** Caps `devicePixelRatio` when quality is not `high`. */
  pixelRatioCap: number
}
