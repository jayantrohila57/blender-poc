import { SCENE_CANVAS_LAYOUT } from "@workspace/three/modules/scene/scene.constants"
import type { OrthographicCamera } from "three"

/** Fit the full ground diamond in view with padding (isometric foreshortening). */
export function sceneIsometricFrustumHeightMeters(
  groundSizeMeters = SCENE_CANVAS_LAYOUT.groundSizeMeters
): number {
  return groundSizeMeters * Math.SQRT2 * 1.28
}

export function sceneComputeIsometricCameraPosition(
  distanceMeters: number,
  horizontalAngleRadians: number,
  elevationRadians: number
): [number, number, number] {
  const horizontalRadius = distanceMeters * Math.cos(elevationRadians)

  return [
    horizontalRadius * Math.sin(horizontalAngleRadians),
    distanceMeters * Math.sin(elevationRadians),
    horizontalRadius * Math.cos(horizontalAngleRadians),
  ]
}

export function sceneFitOrthographicFrustum(
  camera: OrthographicCamera,
  aspect: number,
  frustumHeightMeters: number
): void {
  const halfHeight = frustumHeightMeters / 2
  const halfWidth = (frustumHeightMeters * aspect) / 2

  camera.left = -halfWidth
  camera.right = halfWidth
  camera.top = halfHeight
  camera.bottom = -halfHeight
  camera.updateProjectionMatrix()
}
