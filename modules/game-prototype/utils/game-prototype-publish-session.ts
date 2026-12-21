import {
  environmentBoundsFromConfig,
  environmentFindValidSpawnTile,
  environmentGenerateVolumeSync,
} from "@modules/environment"
import type { GamePrototypeWorldConfig } from "@modules/game-prototype/game-prototype.types"
import { gamePrototypeInstallGameplay } from "@modules/game-prototype/utils/game-prototype-install-gameplay"
import { gamePrototypePlaceIntegrationMarkers } from "@modules/game-prototype/utils/game-prototype-place-integration-markers"
import { gameplayQueuePlayerResetPolicy } from "@modules/gameplay"
import { worldAttemptAtomicSessionReplacement } from "@modules/world"
import { WORLD_DEFAULT_SPAWN_TILE } from "@modules/world/world.constants"

export type GamePrototypePublishResult =
  | { ok: true; spawn: { tileX: number; tileZ: number }; sessionId: string }
  | { ok: false; reason: string }

export function gamePrototypePublishSession(
  world: GamePrototypeWorldConfig
): GamePrototypePublishResult {
  gameplayQueuePlayerResetPolicy("lab_deterministic")
  const config = world.generation
  const bounds = environmentBoundsFromConfig(config)
  const generated = environmentGenerateVolumeSync(config)
  const spawnResult = environmentFindValidSpawnTile(
    generated.volume,
    config,
    WORLD_DEFAULT_SPAWN_TILE
  )
  const destination = gamePrototypePlaceIntegrationMarkers(
    generated.volume,
    spawnResult.tile,
    world.destinationTile
  )
  const session = worldAttemptAtomicSessionReplacement({
    kind: "volume",
    volume: generated.volume,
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
