import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import type { VoxelTileCoord } from "@modules/voxel"
import {
  VOXEL_FACE_NEGATIVE_X,
  VOXEL_FACE_NEGATIVE_Z,
  VOXEL_FACE_POSITIVE_X,
  VOXEL_FACE_POSITIVE_Z,
} from "@modules/voxel"

const FACING_DELTA: Record<
  PlayerInputDirection,
  { tileX: number; tileZ: number }
> = {
  up: { ...VOXEL_FACE_NEGATIVE_Z },
  down: { ...VOXEL_FACE_POSITIVE_Z },
  left: { ...VOXEL_FACE_NEGATIVE_X },
  right: { ...VOXEL_FACE_POSITIVE_X },
}

export function interactionsFacingTile(
  from: VoxelTileCoord,
  direction: PlayerInputDirection
): VoxelTileCoord {
  const delta = FACING_DELTA[direction]
  return { tileX: from.tileX + delta.tileX, tileZ: from.tileZ + delta.tileZ }
}

export function interactionsAdjacentTiles(
  from: VoxelTileCoord
): readonly VoxelTileCoord[] {
  return (Object.keys(FACING_DELTA) as PlayerInputDirection[]).map(
    (direction) => interactionsFacingTile(from, direction)
  )
}
