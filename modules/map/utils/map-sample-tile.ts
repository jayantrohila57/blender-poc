import type { MapCellSample, MapTerrainKind } from "@modules/map/map.types"
import { mapTileInUnloadedColumn } from "@modules/map/utils/map-chunk-loaded"
import {
  VOXEL_BLOCK,
  VOXEL_UNIT,
  type VoxelBlockId,
  type VoxelTileCoord,
} from "@modules/voxel"
import { voxelGetBlockDefinition } from "@modules/voxel/voxel-block-registry"
import { worldResolveBlockInstanceAppearance } from "@modules/world/utils/world-resolve-block-instance-appearance"
import { worldTileToFloorCellCoord } from "@modules/world/utils/world-tile-floor-cell"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

function cellYFromTopSurfaceY(topY: number): number {
  const unit = VOXEL_UNIT.cubeFootprintMeters
  return Math.round(topY / unit) - 1
}

function mapCellSampleBase(
  tileX: number,
  tileZ: number,
  partial: Partial<MapCellSample>
): MapCellSample {
  return {
    tileX,
    tileZ,
    kind: "void",
    elevationYMeters: null,
    topBlockId: null,
    surfaceColor: null,
    chunkLoaded: true,
    ...partial,
  }
}

function mapBlockSurfaceColor(blockId: VoxelBlockId): string | null {
  if (blockId === VOXEL_BLOCK.AIR) return null
  try {
    return worldResolveBlockInstanceAppearance(blockId).color
  } catch {
    return null
  }
}

function classifyTerrain(
  blockId: VoxelBlockId,
  hasGapBelow: boolean
): MapTerrainKind {
  if (blockId === VOXEL_BLOCK.AIR) return "void"
  if (blockId === VOXEL_BLOCK.HAZARD) return "hazard"
  if (blockId === VOXEL_BLOCK.CHECKPOINT) return "checkpoint"
  if (blockId === VOXEL_BLOCK.COLLECTIBLE) return "collectible"
  const def = voxelGetBlockDefinition(blockId)
  if (def.gameplay.water) return "water"
  if (def.visual.materialId === "voxel-wood") return "path"
  if (hasGapBelow) return "gap"
  return "solid"
}

export function mapSampleTile(
  volume: WorldVoxelVolume,
  tileX: number,
  tileZ: number
): MapCellSample {
  if (mapTileInUnloadedColumn(volume, tileX, tileZ)) {
    return mapCellSampleBase(tileX, tileZ, {
      kind: "unloaded",
      chunkLoaded: false,
    })
  }

  const tops = volume.getSolidTops(tileX, tileZ)
  const topY = tops.length > 0 ? tops[tops.length - 1] : null
  if (topY === undefined || topY === null) {
    return mapCellSampleBase(tileX, tileZ, { kind: "void" })
  }

  const cellY = cellYFromTopSurfaceY(topY)
  const cell = { cellX: tileX, cellY, cellZ: tileZ }
  const blockId = volume.getBlockId(cell)
  const floorTop = tops.length > 1 ? tops[tops.length - 2] : null
  const hasGapBelow =
    floorTop !== undefined &&
    floorTop !== null &&
    topY - floorTop > VOXEL_UNIT.cubeFootprintMeters * 1.5

  let surfaceColor = mapBlockSurfaceColor(blockId)
  const kind = classifyTerrain(blockId, hasGapBelow)
  if (kind === "void" && blockId === VOXEL_BLOCK.AIR) {
    const tile: VoxelTileCoord = { tileX, tileZ }
    surfaceColor = mapBlockSurfaceColor(
      volume.getBlockId(worldTileToFloorCellCoord(tile))
    )
  }

  return mapCellSampleBase(tileX, tileZ, {
    kind,
    elevationYMeters: topY,
    topBlockId: blockId === VOXEL_BLOCK.AIR ? null : blockId,
    surfaceColor,
  })
}
