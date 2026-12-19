import type { MapCameraViewportHint } from "@modules/map/map.types"
import { SCENE_CANVAS_LAYOUT } from "@modules/scene/scene.constants"
import { SCENE_CAMERA_CONFIGURATION } from "@modules/scene/scene-camera-config.constants"
import { sceneIsometricFrustumHeightMeters } from "@modules/scene/utils/scene-isometric-camera"
import type { VoxelWorldPosition } from "@modules/voxel"

export type MapCameraViewportInput = Readonly<{
  focusWorld: VoxelWorldPosition
  viewZoom: number
  aspect: number
  frustumHeightMeters?: number
}>

/** Axis-aligned footprint on X/Z; isometric frustum is approximated for the 2D map overlay. */
export function mapDeriveCameraViewportHint(
  input: MapCameraViewportInput | null
): MapCameraViewportHint {
  if (!input) return null
  const baseFrustum =
    input.frustumHeightMeters ??
    sceneIsometricFrustumHeightMeters(SCENE_CANVAS_LAYOUT.groundSizeMeters)
  const zoom = Math.max(input.viewZoom, 1e-6)
  const frustumHeight = baseFrustum / zoom
  const halfHeight = frustumHeight / 2
  const halfWidth = (frustumHeight * input.aspect) / 2
  return {
    centerWorld: input.focusWorld,
    halfWidthMeters: halfWidth,
    halfDepthMeters: halfHeight,
    aspect: input.aspect,
    viewZoom: input.viewZoom,
  }
}

export function mapDefaultCameraViewportAspect(): number {
  return SCENE_CAMERA_CONFIGURATION.frustumHeightMeters > 0 ? 16 / 9 : 16 / 9
}
