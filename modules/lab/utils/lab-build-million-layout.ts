import type { LabVolumeLayout } from "@modules/lab/utils/lab-scenario-helpers"
import {
  labBoundsFromTiles,
  labEmptyVolume,
  labLoadChunksNearSpawn,
  labPlaceColumn,
} from "@modules/lab/utils/lab-scenario-helpers"
import { labYieldToMain } from "@modules/lab/utils/lab-yield-main"
import { VOXEL_BLOCK, VOXEL_CHUNK_SIZE, voxelChunkCoord } from "@modules/voxel"
import {
  WORLD_DEFAULT_SPAWN_TILE,
  WORLD_FLOOR_CELL_Y,
} from "@modules/world/world.constants"

export const LAB_MILLION_VOXEL_TARGET = 1_000_000 as const
const SLICE = 25_000
const SPAN = 128
const CAPACITY = SPAN ** 3
const PAD_RADIUS = 4

function sparseCell(
  index: number,
  spawn: typeof WORLD_DEFAULT_SPAWN_TILE,
  origin: ReturnType<typeof voxelChunkCoord>
) {
  const n = (Math.imul(index, 1_046_729) + 91_337) & (CAPACITY - 1)
  const cellX = (n % SPAN) - SPAN / 2
  const cellZ = (Math.floor(n / SPAN) % SPAN) - SPAN / 2
  const depth = Math.floor(n / (SPAN * SPAN))
  const nearSpawn =
    Math.abs(Math.floor(cellX / VOXEL_CHUNK_SIZE) - origin.cellX) <= 2 &&
    Math.abs(Math.floor(cellZ / VOXEL_CHUNK_SIZE) - origin.cellZ) <= 2
  if (nearSpawn && depth !== 0) return null
  if (
    depth === 0 &&
    Math.abs(cellX - spawn.tileX) <= PAD_RADIUS &&
    Math.abs(cellZ - spawn.tileZ) <= PAD_RADIUS
  )
    return null
  return { cellX, cellY: WORLD_FLOOR_CELL_Y - depth, cellZ }
}

export async function labBuildMillionSparseLayout(
  onProgress?: (placed: number, total: number) => void
): Promise<LabVolumeLayout> {
  const bounds = labBoundsFromTiles(-64, 63, -64, 63)
  const spawn = WORLD_DEFAULT_SPAWN_TILE
  const { volume } = labEmptyVolume(bounds, spawn)
  const total = LAB_MILLION_VOXEL_TARGET

  // A safe grass pad; every subsequent placement is a distinct stored cell.
  let placed = 0
  volume.batch(() => {
    for (let dx = -PAD_RADIUS; dx <= PAD_RADIUS; dx++) {
      for (let dz = -PAD_RADIUS; dz <= PAD_RADIUS; dz++) {
        labPlaceColumn(
          volume,
          { tileX: spawn.tileX + dx, tileZ: spawn.tileZ + dz },
          1,
          VOXEL_BLOCK.GRASS
        )
        placed++
      }
    }
  })
  await labYieldToMain()

  const origin = voxelChunkCoord({
    cellX: spawn.tileX,
    cellY: WORLD_FLOOR_CELL_Y,
    cellZ: spawn.tileZ,
  })
  let index = 0
  // Odd multiplication modulo 2^21 gives a permutation, not repeated hashes.
  // Keep deep cells outside the live horizontal chunk window so the workload
  // measures sparse storage rather than rendering a million visible cells.
  while (placed < total) {
    const end = Math.min(placed + SLICE, total)
    volume.batch(() => {
      while (placed < end) {
        if (index >= CAPACITY) throw new Error("Sparse voxel layout exhausted")
        const cell = sparseCell(index++, spawn, origin)
        if (!cell) continue
        volume.placeBlock(cell, VOXEL_BLOCK.STONE)
        placed++
      }
    })
    onProgress?.(placed, total)
    await labYieldToMain()
  }

  labLoadChunksNearSpawn(volume, spawn, 2)
  return { volume, spawn, bounds }
}
