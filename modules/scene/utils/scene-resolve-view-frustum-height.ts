import { sceneIsometricFrustumHeightMeters } from "@modules/scene/utils/scene-isometric-camera"

export function sceneResolveViewFrustumHeightMeters(
  viewZoom: number,
  baseFrustumHeightMeters = sceneIsometricFrustumHeightMeters()
): number {
  const zoom = Math.max(viewZoom, 1e-6)
  return baseFrustumHeightMeters / zoom
}
