import type {
  EnvironmentGenerationResult,
  EnvironmentWorldGenerationConfig,
} from "@modules/environment/environment-world-generation.types"
import { environmentBoundsFromConfig } from "@modules/environment/utils/environment-bounds-from-config"
import {
  environmentGenerateVolumeIncremental,
  environmentGenerateVolumeSync,
} from "@modules/environment/utils/environment-generate-volume"
import { environmentFindValidSpawnTile } from "@modules/environment/utils/environment-validate-spawn"
import {
  type WorldAtomicSessionReplacementResult,
  worldAttemptAtomicSessionReplacement,
} from "@modules/world"
import { WORLD_DEFAULT_SPAWN_TILE } from "@modules/world/world.constants"

const LARGE_TILE_THRESHOLD = 128 * 128

export type EnvironmentLoadSessionResult = Readonly<{
  session: WorldAtomicSessionReplacementResult
  generation: EnvironmentGenerationResult
}>

export async function environmentLoadSessionAsync(
  config: EnvironmentWorldGenerationConfig,
  options: Readonly<{
    incremental?: boolean
    onProgress?: Parameters<
      typeof environmentGenerateVolumeIncremental
    >[1]["onProgress"]
  }> = {}
): Promise<EnvironmentLoadSessionResult> {
  const bounds = environmentBoundsFromConfig(config)
  const incremental =
    options.incremental ??
    config.widthTiles * config.depthTiles >= LARGE_TILE_THRESHOLD
  const generated = incremental
    ? await environmentGenerateVolumeIncremental(config, {
        tilesPerBatch: Math.min(
          512,
          Math.max(64, Math.floor(config.widthTiles * 2))
        ),
        onProgress: options.onProgress,
      })
    : environmentGenerateVolumeSync(config)

  const spawn = environmentFindValidSpawnTile(
    generated.volume,
    config,
    WORLD_DEFAULT_SPAWN_TILE
  )
  const session = worldAttemptAtomicSessionReplacement({
    kind: "volume",
    volume: generated.volume,
    configuredSpawnTile: spawn.tile,
    bounds,
  })
  return { session, generation: generated.result }
}

export function environmentLoadSessionSync(
  config: EnvironmentWorldGenerationConfig
): EnvironmentLoadSessionResult {
  const bounds = environmentBoundsFromConfig(config)
  const generated = environmentGenerateVolumeSync(config)
  const spawn = environmentFindValidSpawnTile(
    generated.volume,
    config,
    WORLD_DEFAULT_SPAWN_TILE
  )
  const session = worldAttemptAtomicSessionReplacement({
    kind: "volume",
    volume: generated.volume,
    configuredSpawnTile: spawn.tile,
    bounds,
  })
  return { session, generation: generated.result }
}
