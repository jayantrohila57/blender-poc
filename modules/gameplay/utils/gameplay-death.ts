import { GAMEPLAY_HEALTH_DEFAULT } from "@modules/gameplay/gameplay.constants"
import { useGameplayRuntime } from "@modules/gameplay/stores/gameplay-runtime-store"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import { playerRequestRespawn, playerSetInputBlocked } from "@modules/player"
import { worldPeekGameSession } from "@modules/world"

let handledForGeneration: number | null = null

export function gameplayTriggerDeathRespawn(reason: string): void {
  const session = worldPeekGameSession()
  if (!session) return
  const generation = session.getSessionGeneration()
  if (handledForGeneration === generation) return
  handledForGeneration = generation

  gameplayPublish({ kind: "player.death", detail: reason })
  playerSetInputBlocked(true)

  const { checkpointTile } = useGameplayRuntime.getState()
  const spawn = session.getSpawnState().resolvedTile
  const target = checkpointTile ?? spawn
  if (target) playerRequestRespawn({ ...target })

  useGameplayRuntime.setState({ health: GAMEPLAY_HEALTH_DEFAULT })
}

export function gameplayResetDeathLatch(): void {
  handledForGeneration = null
}
