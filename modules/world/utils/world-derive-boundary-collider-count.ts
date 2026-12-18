import { worldDeriveBoundaryColliderLayout } from "@modules/world/utils/world-derive-boundary-collider-layout"

/** Ground cuboid plus outer wall segments from playable footprint. */
export function worldDeriveBoundaryColliderCount(): number {
  const layout = worldDeriveBoundaryColliderLayout()
  return 1 + layout.walls.length
}
