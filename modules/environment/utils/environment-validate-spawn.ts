import type { EnvironmentWorldGenerationConfig } from "@modules/environment/environment-world-generation.types"
import { environmentBoundsFromConfig } from "@modules/environment/utils/environment-bounds-from-config"
import type { VoxelTileCoord } from "@modules/voxel"
import { worldCreateRollValidationContext } from "@modules/world/utils/world-create-roll-validation-context"
import { worldValidateSpawnTile } from "@modules/world/utils/world-validate-spawn-tile"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

export type EnvironmentSpawnValidation = Readonly<{
  valid: boolean
  tile: VoxelTileCoord
  reasons: readonly string[]
}>

export function environmentFindValidSpawnTile(
  volume: WorldVoxelVolume,
  config: EnvironmentWorldGenerationConfig,
  preferredTile: VoxelTileCoord = { tileX: 0, tileZ: 0 }
): EnvironmentSpawnValidation {
  const bounds = environmentBoundsFromConfig(config)
  const context = worldCreateRollValidationContext(volume)
  const preferred = worldValidateSpawnTile(context, preferredTile, bounds)
  if (preferred.valid) {
    return { valid: true, tile: preferredTile, reasons: [] }
  }

  const candidates: VoxelTileCoord[] = []
  for (let radius = 1; radius <= 12; radius++) {
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dz = -radius; dz <= radius; dz++) {
        if (Math.abs(dx) !== radius && Math.abs(dz) !== radius) continue
        candidates.push({
          tileX: preferredTile.tileX + dx,
          tileZ: preferredTile.tileZ + dz,
        })
      }
    }
  }

  for (const tile of candidates) {
    const validation = worldValidateSpawnTile(context, tile, bounds)
    if (validation.valid) {
      return { valid: true, tile, reasons: [] }
    }
  }

  return {
    valid: false,
    tile: preferredTile,
    reasons: preferred.reasons,
  }
}
