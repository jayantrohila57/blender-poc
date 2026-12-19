import {
  VOXEL_FACE_POSITIVE_X,
  type VoxelTileCoord,
  voxelAddTileDelta,
} from "@modules/voxel"
import { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
import { worldAttemptAtomicSessionReplacement } from "@modules/world/utils/world-game-session"
import { worldSeedFlatPlayfieldFloor } from "@modules/world/utils/world-seed-flat-playfield-floor"
import { worldTileToFloorCellCoord } from "@modules/world/utils/world-tile-floor-cell"
import {
  WORLD_DEFAULT_FLOOR_BLOCK_ID,
  WORLD_DEFAULT_SPAWN_TILE,
} from "@modules/world/world.constants"

export const WORLD_TERRAIN_SCENARIOS = [
  "Gap",
  "Drop",
  "Steps",
  "Wall",
  "Ceiling",
  "Bridge",
] as const

type Scenario = (typeof WORLD_TERRAIN_SCENARIOS)[number]

function column(kind: Scenario, step: number): number[] {
  switch (kind) {
    case "Bridge":
      return [0]
    case "Gap":
      return step === 1 ? [] : [0]
    case "Drop":
      return step > 0 ? [-2] : [0]
    case "Steps":
      return [0, 1, 2, 3].slice(0, step + 1)
    case "Wall":
      return step === 1 ? [0, 1, 2, 3] : [0]
    case "Ceiling":
      return step < 3 ? [0, 3] : [0]
  }
}

/** Construct off-screen; publish just one fully formed session. */
export function worldLoadTerrainScenario(kind: Scenario) {
  const volume = createWorldVoxelVolume()
  if (kind !== "Bridge") worldSeedFlatPlayfieldFloor(volume)
  let tile: VoxelTileCoord = WORLD_DEFAULT_SPAWN_TILE
  for (let step = 0; step <= 5; step++) {
    const floor = worldTileToFloorCellCoord(tile)
    const offsets = column(kind, step)
    if (!offsets.includes(0)) volume.removeBlock(floor)
    for (const offset of offsets) {
      volume.placeBlock(
        { ...floor, cellY: floor.cellY + offset },
        WORLD_DEFAULT_FLOOR_BLOCK_ID
      )
    }
    tile = voxelAddTileDelta(tile, VOXEL_FACE_POSITIVE_X)
  }
  return worldAttemptAtomicSessionReplacement({
    kind: "volume",
    volume,
    configuredSpawnTile: WORLD_DEFAULT_SPAWN_TILE,
  })
}
