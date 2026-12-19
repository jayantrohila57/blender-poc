import { gameplayInstallObjectives } from "@modules/gameplay/utils/gameplay-objectives"
import {
  VOXEL_BLOCK,
  VOXEL_FACE_POSITIVE_X,
  type VoxelTileCoord,
  voxelAddTileDelta,
} from "@modules/voxel"
import { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
import { worldAttemptAtomicSessionReplacement } from "@modules/world/utils/world-game-session"
import { worldSeedFlatPlayfieldFloor } from "@modules/world/utils/world-seed-flat-playfield-floor"
import { worldTileToFloorCellCoord } from "@modules/world/utils/world-tile-floor-cell"
import { WORLD_DEFAULT_SPAWN_TILE } from "@modules/world/world.constants"

const DESTINATION_STEPS = 5

function tileAtOffset(offset: number): VoxelTileCoord {
  let tile: VoxelTileCoord = {
    tileX: WORLD_DEFAULT_SPAWN_TILE.tileX,
    tileZ: WORLD_DEFAULT_SPAWN_TILE.tileZ,
  }
  for (let i = 0; i < offset; i++) {
    tile = voxelAddTileDelta(tile, VOXEL_FACE_POSITIVE_X)
  }
  return tile
}

export function gameplayLoadReachDestinationScenario() {
  const volume = createWorldVoxelVolume()
  worldSeedFlatPlayfieldFloor(volume)
  const destTile = tileAtOffset(DESTINATION_STEPS)
  volume.replaceBlock(
    worldTileToFloorCellCoord(destTile),
    VOXEL_BLOCK.DESTINATION
  )
  const result = worldAttemptAtomicSessionReplacement({
    kind: "volume",
    volume,
    configuredSpawnTile: WORLD_DEFAULT_SPAWN_TILE,
  })
  if (result.ok) {
    gameplayInstallObjectives([
      {
        id: "reach-destination",
        kind: "reach_tile",
        title: "Reach destination",
        tile: destTile,
      },
    ])
  }
  return result
}

export function gameplayLoadHazardStripScenario() {
  const volume = createWorldVoxelVolume()
  worldSeedFlatPlayfieldFloor(volume)
  const hazardTile = tileAtOffset(1)
  volume.replaceBlock(worldTileToFloorCellCoord(hazardTile), VOXEL_BLOCK.HAZARD)
  gameplayInstallObjectives([])
  return worldAttemptAtomicSessionReplacement({
    kind: "volume",
    volume,
    configuredSpawnTile: WORLD_DEFAULT_SPAWN_TILE,
  })
}
