import { SCENE_CAMERA_CONFIGURATION } from "@modules/scene/scene-camera-config.constants"
export function sceneValidateCameraConfiguration(
  configuration: typeof SCENE_CAMERA_CONFIGURATION = SCENE_CAMERA_CONFIGURATION
): void {
  const { clip, zoom, frustumHeightMeters, tracking } = configuration
  if (clip.near <= 0 || clip.far <= clip.near) {
    throw new Error("Camera clip planes must satisfy 0 < near < far.")
  }
  if (frustumHeightMeters <= 0) {
    throw new Error("Camera frustumHeightMeters must be positive.")
  }
  if (zoom.min <= 0 || zoom.max < zoom.min || zoom.default < zoom.min) {
    throw new Error("Camera zoom bounds are invalid.")
  }
  if (tracking.focusSmoothingPerSecond <= 0) {
    throw new Error("Camera focusSmoothingPerSecond must be positive.")
  }
}
