import type { VoxelTileCoord } from "@modules/voxel"
import { worldCreateRollValidationContext } from "@modules/world/utils/world-create-roll-validation-context"
import { worldGetPlayableTileBounds } from "@modules/world/utils/world-derive-playable-tile-bounds"
import { worldValidateSpawnTile } from "@modules/world/utils/world-validate-spawn-tile"
import { WORLD_DEFAULT_SPAWN_TILE } from "@modules/world/world.constants"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

/** @deprecated Prefer `worldValidateSpawnTile` / `worldResolveSessionSpawn`. */
export function worldValidatePlayerSpawnClearance(
  volume: WorldVoxelVolume,
  spawnTile: VoxelTileCoord = WORLD_DEFAULT_SPAWN_TILE
): void {
  const validation = worldValidateSpawnTile(
    worldCreateRollValidationContext(volume),
    spawnTile,
    worldGetPlayableTileBounds(volume)
  )
  if (!validation.valid) {
    throw new Error(
      `Spawn tile (${spawnTile.tileX}, ${spawnTile.tileZ}) invalid: ${validation.reasons.join(", ")}`
    )
  }
}
