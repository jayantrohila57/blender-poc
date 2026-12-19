import type { TerrainProfile } from "@modules/terrain/terrain-profile.types"
import { terrainBoundsFromProfile } from "@modules/terrain/utils/terrain-bounds-from-profile"
import { terrainGenerateVolume } from "@modules/terrain/utils/terrain-generate-volume"
import {
  type WorldAtomicSessionReplacementResult,
  worldAttemptAtomicSessionReplacement,
} from "@modules/world"
import { WORLD_DEFAULT_SPAWN_TILE } from "@modules/world/world.constants"

export function terrainLoadSession(
  profile: TerrainProfile
): WorldAtomicSessionReplacementResult {
  const volume = terrainGenerateVolume(profile)
  const bounds = terrainBoundsFromProfile(profile)
  return worldAttemptAtomicSessionReplacement({
    kind: "volume",
    volume,
    configuredSpawnTile: WORLD_DEFAULT_SPAWN_TILE,
    bounds,
  })
}
