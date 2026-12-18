import type { VoxelTileCoord } from "@modules/voxel"
import { worldCreateRollValidationContext } from "@modules/world/utils/world-create-roll-validation-context"
import {
  type WorldPlayableTileBounds,
  worldDerivePlayableTileBounds,
} from "@modules/world/utils/world-derive-playable-tile-bounds"
import { worldEnumeratePlayableTiles } from "@modules/world/utils/world-enumerate-playable-tiles"
import { worldValidateSpawnTile } from "@modules/world/utils/world-validate-spawn-tile"
import { WORLD_DEFAULT_SPAWN_TILE } from "@modules/world/world.constants"
import type { WorldSessionSpawnState } from "@modules/world/world-spawn.types"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

export function worldResolveSessionSpawn(
  volume: WorldVoxelVolume,
  configuredTile: VoxelTileCoord = WORLD_DEFAULT_SPAWN_TILE,
  playableTileBounds: WorldPlayableTileBounds = worldDerivePlayableTileBounds()
): WorldSessionSpawnState {
  const context = worldCreateRollValidationContext(volume.createSnapshot())
  const configuredValidation = worldValidateSpawnTile(
    context,
    configuredTile,
    playableTileBounds
  )

  if (configuredValidation.valid) {
    return {
      configuredTile,
      resolvedTile: configuredTile,
      usedFallback: false,
      validation: configuredValidation,
      playableTileBounds,
    }
  }

  for (const candidate of worldEnumeratePlayableTiles(playableTileBounds)) {
    const validation = worldValidateSpawnTile(
      context,
      candidate,
      playableTileBounds
    )
    if (validation.valid) {
      return {
        configuredTile,
        resolvedTile: candidate,
        usedFallback: true,
        validation,
        playableTileBounds,
      }
    }
  }

  return {
    configuredTile,
    resolvedTile: null,
    usedFallback: true,
    validation: configuredValidation,
    playableTileBounds,
  }
}
