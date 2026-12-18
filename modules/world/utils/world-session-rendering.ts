import type { WorldGameSession } from "@modules/world/world-voxel.types"

export function worldSessionHasRenderableVoxels(
  session: WorldGameSession
): boolean {
  let hasBlock = false
  session.volume.forEachOccupiedCell(() => {
    hasBlock = true
  })
  return hasBlock
}
