import type { VoxelTileCoord } from "@modules/voxel"
import { VOXEL_UNIT } from "@modules/voxel"
import { worldPeekGameSession } from "@modules/world/utils/world-replace-active-game-session"
import {
  WORLD_LAYOUT,
  WORLD_SESSION_LIMITS,
} from "@modules/world/world.constants"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

export type WorldPlayableTileBounds = {
  minTileX: number
  maxTileX: number
  minTileZ: number
  maxTileZ: number
}

export function worldIsValidCoordinate(value: number): boolean {
  return (
    Number.isSafeInteger(value) &&
    Math.abs(value) <= WORLD_SESSION_LIMITS.maxCoordinate
  )
}

export function worldAreValidPlayableBounds(
  bounds: WorldPlayableTileBounds
): boolean {
  return (
    worldIsValidCoordinate(bounds.minTileX) &&
    worldIsValidCoordinate(bounds.maxTileX) &&
    worldIsValidCoordinate(bounds.minTileZ) &&
    worldIsValidCoordinate(bounds.maxTileZ) &&
    bounds.minTileX <= bounds.maxTileX &&
    bounds.minTileZ <= bounds.maxTileZ
  )
}

export function worldLayoutForBounds(bounds: WorldPlayableTileBounds) {
  return {
    ...WORLD_LAYOUT,
    widthMeters:
      (bounds.maxTileX - bounds.minTileX + 1) * WORLD_LAYOUT.tileSizeMeters,
    depthMeters:
      (bounds.maxTileZ - bounds.minTileZ + 1) * WORLD_LAYOUT.tileSizeMeters,
  }
}

export function worldGetPlayableTileBounds(
  volume?: WorldVoxelVolume
): WorldPlayableTileBounds {
  const session = worldPeekGameSession()
  return session && (!volume || session.volume === volume)
    ? session.bounds
    : worldDerivePlayableTileBounds()
}

/** Tile indices where the cube center may rest (cube fully inside world width/depth). */
export function worldDerivePlayableTileBounds(
  widthMeters: number = WORLD_LAYOUT.widthMeters,
  depthMeters: number = WORLD_LAYOUT.depthMeters,
  cubeFootprintMeters = VOXEL_UNIT.cubeFootprintMeters,
  tileSizeMeters = WORLD_LAYOUT.tileSizeMeters
): WorldPlayableTileBounds {
  const halfWidth = widthMeters / 2
  const halfDepth = depthMeters / 2
  const cubeHalf = cubeFootprintMeters / 2
  const minCenterX = -halfWidth + cubeHalf
  const maxCenterX = halfWidth - cubeHalf
  const minCenterZ = -halfDepth + cubeHalf
  const maxCenterZ = halfDepth - cubeHalf

  const minTileX = Math.ceil(minCenterX / tileSizeMeters - 0.5 - 1e-9)
  const maxTileX = Math.floor(maxCenterX / tileSizeMeters - 0.5 + 1e-9)
  const minTileZ = Math.ceil(minCenterZ / tileSizeMeters - 0.5 - 1e-9)
  const maxTileZ = Math.floor(maxCenterZ / tileSizeMeters - 0.5 + 1e-9)

  return { minTileX, maxTileX, minTileZ, maxTileZ }
}

export function worldTileIsInsidePlayableBounds(
  tile: VoxelTileCoord,
  bounds: WorldPlayableTileBounds = worldGetPlayableTileBounds()
): boolean {
  return (
    tile.tileX >= bounds.minTileX &&
    tile.tileX <= bounds.maxTileX &&
    tile.tileZ >= bounds.minTileZ &&
    tile.tileZ <= bounds.maxTileZ
  )
}

export function worldCanApplyTileDelta(
  tile: VoxelTileCoord,
  delta: VoxelTileCoord,
  bounds: WorldPlayableTileBounds = worldGetPlayableTileBounds()
): boolean {
  const nextTile: VoxelTileCoord = {
    tileX: tile.tileX + delta.tileX,
    tileZ: tile.tileZ + delta.tileZ,
  }

  return worldTileIsInsidePlayableBounds(nextTile, bounds)
}
