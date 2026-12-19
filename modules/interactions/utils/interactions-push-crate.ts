import { gameplayAttributesPeekSnapshot } from "@modules/gameplay/utils/gameplay-player-attributes-api"
import { interactionsFacingTile } from "@modules/interactions/utils/interactions-facing-tile"
import type { InteractionResult } from "@modules/interactions/utils/interactions-volume-mutations"
import type { PlayerFrame } from "@modules/player/player.types"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import { VOXEL_BLOCK, type VoxelTileCoord } from "@modules/voxel"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

function cell(tile: VoxelTileCoord) {
  return {
    cellX: tile.tileX,
    cellY: WORLD_FLOOR_CELL_Y,
    cellZ: tile.tileZ,
  }
}

export function interactionsTryPushCrate(
  session: WorldGameSession,
  frame: PlayerFrame,
  direction: PlayerInputDirection
): InteractionResult {
  const face = interactionsFacingTile(frame.tilePosition, direction)
  const beyond = interactionsFacingTile(face, direction)
  const { volume } = session
  const crateCell = cell(face)
  const destCell = cell(beyond)
  if (volume.getBlockId(crateCell) !== VOXEL_BLOCK.CRATE)
    return { ok: false, reason: "no-crate" }
  if (gameplayAttributesPeekSnapshot().propertiesResolved.pushCapacity < 1) {
    return { ok: false, reason: "insufficient-strength" }
  }
  if (volume.getBlockId(destCell) !== VOXEL_BLOCK.AIR)
    return { ok: false, reason: "blocked-destination" }
  if (
    beyond.tileX === frame.tilePosition.tileX &&
    beyond.tileZ === frame.tilePosition.tileZ
  )
    return { ok: false, reason: "player-blocked" }
  volume.removeBlock(crateCell)
  volume.placeBlock(destCell, VOXEL_BLOCK.CRATE)
  return { ok: true, detail: "pushed-crate" }
}
