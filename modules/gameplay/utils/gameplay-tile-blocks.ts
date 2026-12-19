import type { VoxelBlockId, VoxelTileCoord } from "@modules/voxel"
import { VOXEL_BLOCK } from "@modules/voxel"
import {
  type WorldVoxelRollValidationContext,
  worldTileToFloorCellCoord,
} from "@modules/world"

export function gameplayFloorBlockAt(
  world: WorldVoxelRollValidationContext,
  tile: VoxelTileCoord
): VoxelBlockId {
  return world.getBlockId(worldTileToFloorCellCoord(tile))
}

export function gameplayIsHazard(blockId: VoxelBlockId): boolean {
  return blockId === VOXEL_BLOCK.HAZARD
}

export function gameplayIsCheckpoint(blockId: VoxelBlockId): boolean {
  return blockId === VOXEL_BLOCK.CHECKPOINT
}

export function gameplayIsDestination(blockId: VoxelBlockId): boolean {
  return blockId === VOXEL_BLOCK.DESTINATION
}
