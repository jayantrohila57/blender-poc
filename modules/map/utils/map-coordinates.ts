import type { MapCoverageSize } from "@modules/map/map.types"
import type { VoxelTileCoord, VoxelWorldPosition } from "@modules/voxel"
import { VOXEL_UNIT, voxelWorldToTilePosition } from "@modules/voxel"
import type { WorldPlayableTileBounds } from "@modules/world"

/** North-up map: +X east (right), −Z north (up). */
export function mapTileToLocalCell(
  tile: VoxelTileCoord,
  center: VoxelTileCoord
): Readonly<{ col: number; row: number }> {
  return {
    col: tile.tileX - center.tileX,
    row: center.tileZ - tile.tileZ,
  }
}

export function mapLocalCellToTile(
  col: number,
  row: number,
  center: VoxelTileCoord
): VoxelTileCoord {
  return {
    tileX: center.tileX + col,
    tileZ: center.tileZ - row,
  }
}

export function mapWorldToTile(position: VoxelWorldPosition): VoxelTileCoord {
  return voxelWorldToTilePosition(position)
}

export function mapTileToWorldCenter(tile: VoxelTileCoord): VoxelWorldPosition {
  const unit = VOXEL_UNIT.cubeFootprintMeters
  return {
    x: (tile.tileX + 0.5) * unit,
    y: 0,
    z: (tile.tileZ + 0.5) * unit,
  }
}

export function mapClampCoverageRadius(coverage: number): number {
  return Math.max(1, Math.floor(coverage / 2))
}

/** Tiles along one edge of the square footprint for a coverage preset. */
export function mapTileSpanForCoverage(coverage: number): number {
  return mapClampCoverageRadius(coverage) * 2 + 1
}

/** Fit one tile per cell when rendering into a square `boxPx` viewport. */
export function mapPixelsPerTileForBoxSize(
  boxPx: number,
  coverage: number
): number {
  const span = mapTileSpanForCoverage(coverage)
  if (span <= 0 || boxPx <= 0) return 8
  return Math.max(4, Math.floor(boxPx / span))
}

export const MAP_FIT_PADDING_TILES = 1

export function mapCenterTileForPlayableBounds(
  bounds: WorldPlayableTileBounds
): VoxelTileCoord {
  return {
    tileX: Math.floor((bounds.minTileX + bounds.maxTileX) / 2),
    tileZ: Math.floor((bounds.minTileZ + bounds.maxTileZ) / 2),
  }
}

/** Odd tile span that fits playable bounds with padding (world-centered fit mode). */
export function mapCoverageSpanForPlayableBounds(
  bounds: WorldPlayableTileBounds,
  paddingTiles = MAP_FIT_PADDING_TILES
): number {
  const spanX = bounds.maxTileX - bounds.minTileX + 1
  const spanZ = bounds.maxTileZ - bounds.minTileZ + 1
  let span = Math.max(spanX, spanZ) + paddingTiles * 2
  if (span % 2 === 0) span += 1
  return Math.max(3, span)
}

export function mapViewportFitFromPlayableBounds(
  bounds: WorldPlayableTileBounds,
  boxPx: number
): Readonly<{
  centerTile: VoxelTileCoord
  coverage: number
  pixelsPerTile: number
  followPlayer: false
}> {
  const coverage = mapCoverageSpanForPlayableBounds(bounds)
  return {
    centerTile: mapCenterTileForPlayableBounds(bounds),
    coverage,
    pixelsPerTile: mapPixelsPerTileForBoxSize(boxPx, coverage),
    followPlayer: false,
  }
}

/** @deprecated Prefer mapCoverageSpanForPlayableBounds for fit mode. */
export function mapCoverageForPlayableBounds(
  bounds: WorldPlayableTileBounds
): MapCoverageSize {
  const span = mapCoverageSpanForPlayableBounds(bounds)
  return span > 22 ? 40 : 20
}

export function mapEnumerateTilesInSquare(
  center: VoxelTileCoord,
  coverage: number
): readonly VoxelTileCoord[] {
  const radius = mapClampCoverageRadius(coverage)
  const tiles: VoxelTileCoord[] = []
  for (let row = -radius; row <= radius; row++) {
    for (let col = -radius; col <= radius; col++) {
      tiles.push(mapLocalCellToTile(col, row, center))
    }
  }
  return tiles
}
