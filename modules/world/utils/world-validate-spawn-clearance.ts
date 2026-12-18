import type { VoxelTileCoord } from "@modules/voxel"
import { WORLD_DEFAULT_SPAWN_TILE } from "@modules/world/world.constants"
import {
  worldTileToFloorCellCoord,
  worldTileToSpawnBodyCellCoord,
} from "@modules/world/utils/world-tile-floor-cell"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

export function worldValidatePlayerSpawnClearance(
  volume: WorldVoxelVolume,
  spawnTile: VoxelTileCoord = WORLD_DEFAULT_SPAWN_TILE
): void {
  const floor = worldTileToFloorCellCoord(spawnTile)
  const body = worldTileToSpawnBodyCellCoord(spawnTile)

  if (volume.getBlockId(floor) === "air") {
    throw new Error(
      `Spawn tile (${spawnTile.tileX}, ${spawnTile.tileZ}) has no floor voxel at cellY=${floor.cellY}`
    )
  }

  if (volume.getBlockId(body) !== "air") {
    throw new Error(
      `Spawn tile (${spawnTile.tileX}, ${spawnTile.tileZ}) body cell must be air for player clearance`
    )
  }
}