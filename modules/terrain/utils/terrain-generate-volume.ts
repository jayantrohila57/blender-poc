import type { TerrainProfile } from "@modules/terrain/terrain-profile.types"
import {
  terrainFbm,
  terrainValueNoise,
} from "@modules/terrain/utils/terrain-noise"
import {
  VOXEL_BLOCK,
  type VoxelBlockId,
  type VoxelCellCoord,
  type VoxelTileCoord,
  voxelChunkCoord,
  voxelChunkKey,
} from "@modules/voxel"
import {
  createWorldVoxelVolume,
  type WorldVoxelVolume,
  worldTileToFloorCellCoord,
} from "@modules/world"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"

function columnHeight(profile: TerrainProfile, tileX: number, tileZ: number) {
  const { seed, frequency, amplitudeCells, baseHeightCells, id } = profile
  let n = terrainFbm(seed, tileX, tileZ, 4, frequency)
  if (id === "valleys") n = 1 - n
  if (id === "cliffs") n = n > 0.55 ? 0.9 : n * 0.4
  if (id === "plateau") n = n > 0.35 ? 0.85 : n
  if (id === "island") {
    const r = Math.hypot(tileX, tileZ) / (profile.widthTiles * 0.35)
    n *= Math.max(0, 1 - r * r)
  }
  if (id === "river") {
    const ridge = Math.abs(
      tileX * 0.12 + terrainValueNoise(seed, tileZ, tileX) * 2
    )
    if (ridge < 0.35) n *= 0.2
  }
  const cells = Math.round(baseHeightCells + n * amplitudeCells)
  return Math.max(1, cells)
}

function surfaceBlock(
  profile: TerrainProfile,
  tileX: number,
  tileZ: number,
  topCellY: number
): VoxelBlockId {
  const noise = terrainValueNoise(profile.seed + 3, tileX, tileZ)
  if (profile.waterLevelCells !== null && topCellY <= profile.waterLevelCells) {
    return VOXEL_BLOCK.WATER
  }
  if (profile.id === "forest" && noise < profile.vegetationDensity * 0.25) {
    return VOXEL_BLOCK.LEAVES
  }
  if (noise < profile.vegetationDensity * 0.15) return VOXEL_BLOCK.GRASS
  if (noise < profile.vegetationDensity * 0.45) return VOXEL_BLOCK.DIRT
  return VOXEL_BLOCK.STONE
}

function fillColumn(
  volume: WorldVoxelVolume,
  tile: VoxelTileCoord,
  heightCells: number,
  profile: TerrainProfile
) {
  const floor = worldTileToFloorCellCoord(tile)
  for (let layer = 0; layer < heightCells; layer++) {
    const cell: VoxelCellCoord = {
      ...floor,
      cellY: WORLD_FLOOR_CELL_Y + layer,
    }
    const top = layer === heightCells - 1
    const blockId = top
      ? surfaceBlock(profile, tile.tileX, tile.tileZ, cell.cellY)
      : layer < heightCells - 3
        ? VOXEL_BLOCK.STONE
        : VOXEL_BLOCK.DIRT
    volume.placeBlock(cell, blockId)
  }
  if (profile.id === "cave" && heightCells > 2) {
    const hollow: VoxelCellCoord = {
      ...floor,
      cellY: WORLD_FLOOR_CELL_Y + 1,
    }
    volume.removeBlock(hollow)
  }
}

function waterPlane(
  volume: WorldVoxelVolume,
  profile: TerrainProfile,
  bounds: {
    minTileX: number
    maxTileX: number
    minTileZ: number
    maxTileZ: number
  }
) {
  if (profile.waterLevelCells === null) return
  const level = profile.waterLevelCells
  for (let tileX = bounds.minTileX; tileX <= bounds.maxTileX; tileX++) {
    for (let tileZ = bounds.minTileZ; tileZ <= bounds.maxTileZ; tileZ++) {
      const floor = worldTileToFloorCellCoord({ tileX, tileZ })
      for (let cellY = WORLD_FLOOR_CELL_Y; cellY <= level; cellY++) {
        const cell = { ...floor, cellY }
        if (volume.getBlockId(cell) === VOXEL_BLOCK.AIR) {
          volume.placeBlock(cell, VOXEL_BLOCK.WATER)
        }
      }
    }
  }
}

export function terrainGenerateVolume(
  profile: TerrainProfile
): WorldVoxelVolume {
  const volume = createWorldVoxelVolume()
  const halfW = Math.floor(profile.widthTiles / 2)
  const halfD = Math.floor(profile.depthTiles / 2)
  const bounds = {
    minTileX: -halfW,
    maxTileX: -halfW + profile.widthTiles - 1,
    minTileZ: -halfD,
    maxTileZ: -halfD + profile.depthTiles - 1,
  }
  const loadedChunks = new Set<string>()
  volume.batch(() => {
    for (let tileX = bounds.minTileX; tileX <= bounds.maxTileX; tileX++) {
      for (let tileZ = bounds.minTileZ; tileZ <= bounds.maxTileZ; tileZ++) {
        const heightCells = columnHeight(profile, tileX, tileZ)
        fillColumn(volume, { tileX, tileZ }, heightCells, profile)
        const floor = worldTileToFloorCellCoord({ tileX, tileZ })
        loadedChunks.add(voxelChunkKey(voxelChunkCoord(floor)))
      }
    }
    waterPlane(volume, profile, bounds)
  })
  for (const key of loadedChunks) volume.setChunkLoaded(key, true)
  return volume
}
