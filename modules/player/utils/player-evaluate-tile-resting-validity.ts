import type { PlayerTilePosition } from "@modules/player/player.types"
import { usePlayerStore } from "@modules/player/stores/player-store"
import {
  worldAcquireRollValidationContext,
  worldPeekGameSession,
  worldValidateSpawnTile,
} from "@modules/world"
import type { WorldSpawnRejectReason } from "@modules/world/world-spawn.types"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

export type PlayerTileRestingValidity =
  | { supported: true }
  | { supported: false; reasons: readonly WorldSpawnRejectReason[] }

export function playerEvaluateTileRestingValidity(
  tile: PlayerTilePosition,
  session: WorldGameSession
): PlayerTileRestingValidity {
  const validation = worldValidateSpawnTile(
    worldAcquireRollValidationContext(session),
    tile,
    session.getSpawnState().playableTileBounds
  )

  if (validation.valid) {
    return { supported: true }
  }

  return { supported: false, reasons: validation.reasons }
}

export function playerEvaluateCurrentTileRestingValidity(
  session: WorldGameSession | null = worldPeekGameSession()
): PlayerTileRestingValidity | null {
  if (!session) {
    return null
  }

  return playerEvaluateTileRestingValidity(
    usePlayerStore.getState().tilePosition,
    session
  )
}
