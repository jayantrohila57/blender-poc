import type { PlayerTilePosition } from "@modules/player/player.types"
import type { PlayerRollPathValidationStats } from "@modules/player/utils/player-roll-path-validation-stats"

export type PlayerRollValidationRejectReason =
  | "target-not-traversable"
  | "path-blocked"
  | "landing-mismatch"

export type PlayerRollValidationDiagnostic = {
  accepted: boolean
  reason: PlayerRollValidationRejectReason | null
  worldRevision: number
  durationMs: number
  startTile: PlayerTilePosition
  targetTile: PlayerTilePosition
  stats: PlayerRollPathValidationStats
}