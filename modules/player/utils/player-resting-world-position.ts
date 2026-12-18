import type {
  PlayerPosition,
  PlayerTilePosition,
} from "@modules/player/player.types"
import { playerTileToWorldPosition } from "@modules/player/utils/player-tile-world-coordinates"
import {
  worldAcquireRollValidationContext,
  worldDeriveRestingWorldPositionForTile,
  worldPeekGameSession,
} from "@modules/world"

export type PlayerRestingWorldPosition =
  | { kind: "supported"; position: PlayerPosition }
  | { kind: "unsupported"; nominalPosition: PlayerPosition }

export function playerResolveRestingWorldPositionForTile(
  tile: PlayerTilePosition
): PlayerRestingWorldPosition {
  const session = worldPeekGameSession()
  if (!session) {
    return {
      kind: "unsupported",
      nominalPosition: playerTileToWorldPosition(tile),
    }
  }

  const derived = worldDeriveRestingWorldPositionForTile(
    worldAcquireRollValidationContext(session),
    tile
  )

  if (derived.kind === "unsupported") {
    return {
      kind: "unsupported",
      nominalPosition: derived.nominalPosition,
    }
  }

  return { kind: "supported", position: derived.position }
}

/** Resting centre when supported; nominal tile height when unsupported (not a valid rest). */
export function playerRestingWorldPositionForTile(
  tile: PlayerTilePosition
): PlayerPosition {
  const resolved = playerResolveRestingWorldPositionForTile(tile)
  return resolved.kind === "supported"
    ? resolved.position
    : resolved.nominalPosition
}
