import { entitiesApplyStructuralCollapse } from "@modules/entities"
import { gameplayHasCapability } from "@modules/gameplay/utils/gameplay-capabilities"
import { INTERACTIONS_PROTECTED_BLOCKS } from "@modules/interactions/interactions.constants"
import { interactionsFacingTile } from "@modules/interactions/utils/interactions-facing-tile"
import type { PlayerFrame } from "@modules/player/player.types"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import {
  VOXEL_BLOCK,
  type VoxelBlockId,
  type VoxelCellCoord,
  type VoxelTileCoord,
  voxelGetBlockDefinition,
} from "@modules/voxel"
import {
  worldLevelBlockAllowed,
  worldTileIsInsidePlayableBounds,
} from "@modules/world"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import type { WorldGameSession } from "@modules/world/world-voxel.types"
import { worldEditRecord } from "@modules/world-editor"

export type InteractionResult =
  { ok: true; detail: string } | { ok: false; reason: string }

function cellAt(
  tile: VoxelTileCoord,
  cellY = WORLD_FLOOR_CELL_Y
): VoxelCellCoord {
  return { cellX: tile.tileX, cellY, cellZ: tile.tileZ }
}

function manhattan(a: VoxelTileCoord, b: VoxelTileCoord): number {
  return Math.abs(a.tileX - b.tileX) + Math.abs(a.tileZ - b.tileZ)
}

function canReach(frame: PlayerFrame, target: VoxelTileCoord): boolean {
  return (
    manhattan(frame.tilePosition, target) <= 3 &&
    worldTileIsInsidePlayableBounds(target)
  )
}

function isProtected(id: VoxelBlockId): boolean {
  if (INTERACTIONS_PROTECTED_BLOCKS.has(id)) return true
  const def = voxelGetBlockDefinition(id)
  return !def.gameplay.breakable && id !== VOXEL_BLOCK.AIR
}

export function interactionsTryPlaceBlock(
  session: WorldGameSession,
  frame: PlayerFrame,
  direction: PlayerInputDirection,
  blockId: VoxelBlockId
): InteractionResult {
  if (!worldLevelBlockAllowed(blockId))
    return { ok: false, reason: "level-block-disallowed" }
  const { volume, bounds } = session
  const face = interactionsFacingTile(frame.tilePosition, direction)
  const stack = cellAt(face)
  const above = { ...stack, cellY: stack.cellY + 1 }
  if (!canReach(frame, face)) return { ok: false, reason: "out-of-range" }
  if (!worldTileIsInsidePlayableBounds(face, bounds))
    return { ok: false, reason: "out-of-bounds" }
  const existing = volume.getBlockId(stack)
  const head = volume.getBlockId(above)
  if (existing !== VOXEL_BLOCK.AIR)
    return { ok: false, reason: "cell-occupied" }
  if (head !== VOXEL_BLOCK.AIR) return { ok: false, reason: "no-headroom" }
  if (
    face.tileX === frame.tilePosition.tileX &&
    face.tileZ === frame.tilePosition.tileZ
  )
    return { ok: false, reason: "player-occupancy" }
  worldEditRecord(stack, existing, blockId)
  volume.placeBlock(stack, blockId)
  return { ok: true, detail: `placed-${blockId}` }
}

export function interactionsTryRemoveBlock(
  session: WorldGameSession,
  frame: PlayerFrame,
  direction: PlayerInputDirection
): InteractionResult {
  const face = interactionsFacingTile(frame.tilePosition, direction)
  const cell = cellAt(face)
  if (!canReach(frame, face)) return { ok: false, reason: "out-of-range" }
  const { volume } = session
  const blockId = volume.getBlockId(cell)
  if (blockId === VOXEL_BLOCK.AIR) return { ok: false, reason: "empty" }
  if (isProtected(blockId)) return { ok: false, reason: "protected" }
  const def = voxelGetBlockDefinition(blockId)
  if (!def.gameplay.breakable) return { ok: false, reason: "not-breakable" }
  worldEditRecord(cell, blockId, VOXEL_BLOCK.AIR)
  volume.removeBlock(cell)
  if (gameplayHasCapability("structural-collapse"))
    entitiesApplyStructuralCollapse(session, cell)
  return { ok: true, detail: `removed-${blockId}` }
}

export function interactionsTryUseBlock(
  session: WorldGameSession,
  frame: PlayerFrame,
  direction: PlayerInputDirection
): InteractionResult {
  const face = interactionsFacingTile(frame.tilePosition, direction)
  const cell = cellAt(face)
  if (!canReach(frame, face)) return { ok: false, reason: "out-of-range" }
  const blockId = session.volume.getBlockId(cell)
  if (blockId === VOXEL_BLOCK.AIR) return { ok: false, reason: "empty" }
  if (!voxelGetBlockDefinition(blockId).gameplay.interactive)
    return { ok: false, reason: "not-interactive" }
  return { ok: true, detail: `use-${blockId}@${face.tileX},${face.tileZ}` }
}
