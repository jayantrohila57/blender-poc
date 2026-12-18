import type { SceneRenderingConfiguration } from "@modules/scene/scene-rendering.types"
import { sceneValidateRenderingConfiguration } from "@modules/scene/utils/scene-validate-rendering-config"
import { WORLD_LAYOUT } from "@modules/world"

const playableHalfExtentMeters =
  Math.hypot(WORLD_LAYOUT.widthMeters, WORLD_LAYOUT.depthMeters) / 2

/** Post-processing and GL settings — expensive features default off. */
export const SCENE_RENDERING_CONFIGURATION = {
  antialias: true,
  toneMapping: {
    enabled: false,
    mode: "aces-filmic",
    exposure: 1,
  },
  depthOfField: {
    enabled: false,
    focusDistanceMeters: 0,
    focalLengthMm: 50,
    bokehScale: 2,
    playableSharpRadiusMeters: playableHalfExtentMeters,
  },
  bloom: {
    enabled: false,
    intensity: 0.35,
    threshold: 0.85,
  },
  ambientOcclusion: {
    enabled: false,
    intensity: 0.5,
  },
  quality: "medium",
  pixelRatioCap: 2,
} satisfies SceneRenderingConfiguration

sceneValidateRenderingConfiguration()
