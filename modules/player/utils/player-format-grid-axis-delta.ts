import type { PlayerTilePosition } from "@modules/player/player.types"
import { voxelFormatTileDelta } from "@modules/voxel"

/** @deprecated Import `voxelFormatTileDelta` from `@modules/voxel` */
export function playerFormatGridAxisDelta(delta: PlayerTilePosition): string {
  return voxelFormatTileDelta(delta)
}
