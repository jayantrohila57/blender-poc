import type { LabVolumeLayout } from "@modules/lab/utils/lab-scenario-helpers"
import {
  labBoundsFromTiles,
  labEmptyVolume,
  labHash,
  labLoadChunksNearSpawn,
  labPlaceColumn,
} from "@modules/lab/utils/lab-scenario-helpers"
import { labYieldToMain } from "@modules/lab/utils/lab-yield-main"
import { VOXEL_BLOCK } from "@modules/voxel"
import {
  WORLD_DEFAULT_SPAWN_TILE,
  WORLD_FLOOR_CELL_Y,
} from "@modules/world/world.constants"

export const LAB_MILLION_VOXEL_TARGET = 1_000_000 as const
const SLICE = 25_000

export async function labBuildMillionSparseLayout(
  onProgress?: (placed: number, total: number) => void
): Promise<LabVolumeLayout> {
  const bounds = labBoundsFromTiles(-64, 63, -64, 63)
  const spawn = WORLD_DEFAULT_SPAWN_TILE
  const { volume } = labEmptyVolume(bounds, spawn)
  const total = LAB_MILLION_VOXEL_TARGET

  labPlaceColumn(volume, spawn, 1, VOXEL_BLOCK.GRASS)
  await labYieldToMain()

  for (let start = 0; start < total; start += SLICE) {
    const end = Math.min(start + SLICE, total)
    volume.batch(() => {
      for (let i = start; i < end; i++) {
        const h = labHash(91_337, i)
        const cellX = (h % 128) - 64
        const cellZ = (Math.floor(h / 128) % 128) - 64
        const cellY = WORLD_FLOOR_CELL_Y + (h % 3)
        volume.placeBlock({ cellX, cellY, cellZ }, VOXEL_BLOCK.STONE)
      }
    })
    onProgress?.(end, total)
    await labYieldToMain()
  }

  labLoadChunksNearSpawn(volume, spawn, 2)
  return { volume, spawn, bounds }
}
