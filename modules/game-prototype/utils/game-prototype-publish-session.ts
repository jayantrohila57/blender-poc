import {
  environmentBoundsFromConfig,
  environmentFindValidSpawnTile,
  environmentGenerateVolumeIncremental,
  environmentGenerateVolumeSync,
} from "@modules/environment"
import type { GamePrototypeWorldConfig } from "@modules/game-prototype/game-prototype.types"
import { gamePrototypeInstallGameplay } from "@modules/game-prototype/utils/game-prototype-install-gameplay"
import { gamePrototypePlaceIntegrationMarkers } from "@modules/game-prototype/utils/game-prototype-place-integration-markers"
import { gameplayQueuePlayerResetPolicy } from "@modules/gameplay"
import { worldAttemptAtomicSessionReplacement } from "@modules/world"
import { WORLD_DEFAULT_SPAWN_TILE } from "@modules/world/world.constants"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

export type GamePrototypePublishResult =
  | { ok: true; spawn: { tileX: number; tileZ: number }; sessionId: string }
  | { ok: false; reason: string }

function publishGeneratedVolume(
  world: GamePrototypeWorldConfig,
  volume: WorldVoxelVolume
): GamePrototypePublishResult {
  const config = world.generation
  const bounds = environmentBoundsFromConfig(config)
  const spawnResult = environmentFindValidSpawnTile(
    volume,
    config,
    WORLD_DEFAULT_SPAWN_TILE
  )
  const destination = gamePrototypePlaceIntegrationMarkers(
    volume,
    spawnResult.tile,
    world.destinationTile
  )
  const session = worldAttemptAtomicSessionReplacement({
    kind: "volume",
    volume,
    configuredSpawnTile: spawnResult.tile,
    bounds,
  })
  if (!session.ok) {
    return { ok: false, reason: session.reason ?? "session-replace-failed" }
  }
  gamePrototypeInstallGameplay(destination)
  return {
    ok: true,
    spawn: spawnResult.tile,
    sessionId: String(session.sessionGeneration),
  }
}

export function gamePrototypePublishSession(
  world: GamePrototypeWorldConfig
): GamePrototypePublishResult {
  gameplayQueuePlayerResetPolicy("lab_deterministic")
  const generated = environmentGenerateVolumeSync(world.generation)
  return publishGeneratedVolume(world, generated.volume)
}

export async function gamePrototypePublishSessionAsync(
  world: GamePrototypeWorldConfig,
  options: Readonly<{
    onProgress?: (percent: number) => void
  }> = {}
): Promise<GamePrototypePublishResult> {
  gameplayQueuePlayerResetPolicy("lab_deterministic")
  const config = world.generation
  const generated = await environmentGenerateVolumeIncremental(config, {
    tilesPerBatch: Math.min(
      512,
      Math.max(64, Math.floor(config.widthTiles * 2))
    ),
    onProgress: (progress) => {
      if (progress.tilesTotal <= 0) return
      options.onProgress?.(
        Math.round((progress.tilesCompleted / progress.tilesTotal) * 100)
      )
    },
  })
  return publishGeneratedVolume(world, generated.volume)
}
