import type { OrthographicCamera } from "three"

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
