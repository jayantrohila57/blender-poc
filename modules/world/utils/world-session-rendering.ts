import type { WorldGameSession } from "@modules/world/world-voxel.types"

export function worldSessionHasRenderableVoxels(
  session: WorldGameSession
): boolean {
  return session.volume
    .getChunks()
    .some((chunk) => chunk.loaded && chunk.count > 0)
}
