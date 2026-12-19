import type { PlayerTilePosition } from "@modules/player/player.types"

export type PlayerRollValidationRejectReason =
  "boundary" | "wall" | "ceiling" | "ledge"

export type PlayerRollValidationDiagnostic = {
  accepted: boolean
  reason: PlayerRollValidationRejectReason | null
  worldRevision: number
  durationMs: number
  startTile: PlayerTilePosition
  targetTile: PlayerTilePosition
  riseMeters: number
}
