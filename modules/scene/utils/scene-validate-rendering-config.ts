import { SCENE_RENDERING_CONFIGURATION } from "@modules/scene/scene-rendering.constants"
import type { SceneRenderingConfiguration } from "@modules/scene/scene-rendering.types"

export function sceneValidateRenderingConfiguration(
  configuration: SceneRenderingConfiguration = SCENE_RENDERING_CONFIGURATION
): void {
  const { toneMapping, depthOfField, bloom, ambientOcclusion, pixelRatioCap } =
    configuration

  if (toneMapping.exposure <= 0) {
    throw new Error("Tone mapping exposure must be positive.")
  }
  if (depthOfField.focalLengthMm <= 0 || depthOfField.bokehScale < 0) {
    throw new Error("Depth of field lens settings are invalid.")
  }
  if (depthOfField.playableSharpRadiusMeters <= 0) {
    throw new Error(
      "Depth of field playableSharpRadiusMeters must be positive."
    )
  }
  if (bloom.intensity < 0 || bloom.threshold < 0 || bloom.threshold > 1) {
    throw new Error("Bloom parameters are out of range.")
  }
  if (ambientOcclusion.intensity < 0) {
    throw new Error("Ambient occlusion intensity must be non-negative.")
  }
  if (pixelRatioCap <= 0) {
    throw new Error("pixelRatioCap must be positive.")
  }
}
