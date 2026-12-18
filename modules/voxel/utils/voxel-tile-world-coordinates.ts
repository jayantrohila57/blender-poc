import type {
  VoxelTileCoord,
  VoxelWorldPosition,
} from "@modules/voxel/voxel.types"
import { VOXEL_CUBE_BODY } from "@modules/voxel/voxel-cube.constants"
import { VOXEL_UNIT } from "@modules/voxel/voxel-unit.constants"

/** Tile index → unit cube centre (grid lines at integer world coordinates). */
export function voxelTileToWorldPosition(
  tile: VoxelTileCoord
): VoxelWorldPosition {
  const tileSize = VOXEL_UNIT.tileSizeMeters

  return {
    x: (tile.tileX + 0.5) * tileSize,
    y: VOXEL_CUBE_BODY.cubeCenterHeightMeters,
    z: (tile.tileZ + 0.5) * tileSize,
  }
}

export function voxelLerpWorldBetweenTiles(
  fromTile: VoxelTileCoord,
  toTile: VoxelTileCoord,
  progress: number
): VoxelWorldPosition {
  const fromWorld = voxelTileToWorldPosition(fromTile)
  const toWorld = voxelTileToWorldPosition(toTile)
  const t = Math.min(1, Math.max(0, progress))

  return {
    x: fromWorld.x + (toWorld.x - fromWorld.x) * t,
    y: fromWorld.y,
    z: fromWorld.z + (toWorld.z - fromWorld.z) * t,
  }
}

export function voxelWorldToTilePosition(
  position: VoxelWorldPosition
): VoxelTileCoord {
  const tileSize = VOXEL_UNIT.tileSizeMeters

  return {
    tileX: Math.floor((position.x + 1e-9) / tileSize),
    tileZ: Math.floor((position.z + 1e-9) / tileSize),
  }
}

export function voxelLerpWorldPosition(
  from: VoxelWorldPosition,
  to: VoxelWorldPosition,
  progress: number
): VoxelWorldPosition {
  const t = Math.min(1, Math.max(0, progress))

  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t,
    z: from.z + (to.z - from.z) * t,
  }
}

export function voxelAddTileDelta(
  tile: VoxelTileCoord,
  delta: VoxelTileCoord
): VoxelTileCoord {
  return {
    tileX: tile.tileX + delta.tileX,
    tileZ: tile.tileZ + delta.tileZ,
  }
}
