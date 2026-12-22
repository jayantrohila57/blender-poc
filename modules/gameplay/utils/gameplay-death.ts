import { useGameplayRuntime } from "@modules/gameplay/stores/gameplay-runtime-store"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import { gameplayAttributesReviveAfterRespawn } from "@modules/gameplay/utils/gameplay-player-attributes-api"
import { playerRequestRespawn, playerSetInputBlocked } from "@modules/player"
import { worldPeekGameSession } from "@modules/world"

let handledForGeneration: number | null = null
let awaitingRespawnIdle = false

export function gameplayTriggerDeathRespawn(reason: string): void {
  const session = worldPeekGameSession()
  if (!session) return
  const generation = session.getSessionGeneration()
  if (handledForGeneration === generation) return
  handledForGeneration = generation

  gameplayPublish({ kind: "player.death", detail: reason })
  playerSetInputBlocked(true)
  awaitingRespawnIdle = true

  const { checkpointTile } = useGameplayRuntime.getState()
  const spawn = session.getSpawnState().resolvedTile
  const target = checkpointTile ?? spawn
  if (target) playerRequestRespawn({ ...target })
}

export function gameplayOnPlayerRespawnIdle(): void {
  if (!awaitingRespawnIdle) return
  awaitingRespawnIdle = false
  handledForGeneration = null
  gameplayAttributesReviveAfterRespawn()
  playerSetInputBlocked(false)
}

export function gameplayResetDeathLatch(): void {
  handledForGeneration = null
  awaitingRespawnIdle = false
}
