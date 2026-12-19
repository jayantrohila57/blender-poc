import { interactionsFacingTile } from "@modules/interactions/utils/interactions-facing-tile"
import type { InteractionResult } from "@modules/interactions/utils/interactions-volume-mutations"
import type { PlayerFrame } from "@modules/player/player.types"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import {
  VOXEL_BLOCK,
  VOXEL_FACE_NEGATIVE_X,
  VOXEL_FACE_NEGATIVE_Z,
  VOXEL_FACE_POSITIVE_X,
  VOXEL_FACE_POSITIVE_Z,
  voxelAddTileDelta,
} from "@modules/voxel"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

const OPPOSITE: Record<PlayerInputDirection, { tileX: number; tileZ: number }> =
  {
    up: { ...VOXEL_FACE_POSITIVE_Z },
    down: { ...VOXEL_FACE_NEGATIVE_Z },
    left: { ...VOXEL_FACE_POSITIVE_X },
    right: { ...VOXEL_FACE_NEGATIVE_X },
  }

function cell(tileX: number, tileZ: number) {
  return { cellX: tileX, cellY: WORLD_FLOOR_CELL_Y, cellZ: tileZ }
}

export function interactionsTryPullCrate(
  session: WorldGameSession,
  frame: PlayerFrame,
  direction: PlayerInputDirection
): InteractionResult {
  const face = interactionsFacingTile(frame.tilePosition, direction)
  const dest = voxelAddTileDelta(frame.tilePosition, OPPOSITE[direction])
  const { volume } = session
  if (volume.getBlockId(cell(face.tileX, face.tileZ)) !== VOXEL_BLOCK.CRATE)
    return { ok: false, reason: "no-crate" }
  if (volume.getBlockId(cell(dest.tileX, dest.tileZ)) !== VOXEL_BLOCK.AIR)
    return { ok: false, reason: "pull-destination-blocked" }
  volume.removeBlock(cell(face.tileX, face.tileZ))
  volume.placeBlock(cell(dest.tileX, dest.tileZ), VOXEL_BLOCK.CRATE)
  return { ok: true, detail: "pulled-crate" }
}
