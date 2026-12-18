import type { PlayerMovementState } from "@modules/player/player.types"

export function playerFormatAxisMeters(value: number): string {
  return value.toFixed(2)
}

export function playerFormatSpeedMetersPerSecond(
  speedMetersPerSecond: number
): string {
  return `${speedMetersPerSecond.toFixed(2)} m/s`
}

export function playerFormatTileCoordinate(tile: number): string {
  return String(tile)
}

const MOVEMENT_STATE_LABELS: Record<PlayerMovementState, string> = {
  falling: "Falling",
  idle: "Idle",
  rolling: "Rolling",
  settling: "Settling",
}

export function playerFormatMovementState(state: PlayerMovementState): string {
  return MOVEMENT_STATE_LABELS[state]
}

export function playerFormatRollValidationAccepted(accepted: boolean): string {
  return accepted ? "Accepted" : "Rejected"
}

export function playerFormatRollValidationReason(
  reason: string | null
): string {
  if (!reason) {
    return "—"
  }
  const labels: Record<string, string> = {
    "target-not-traversable": "Target not traversable",
    "path-blocked": "Path blocked",
    "landing-mismatch": "Landing mismatch",
  }
  return labels[reason] ?? reason
}

export function playerFormatSupportTopYMeters(value: number | null): string {
  if (value === null) {
    return "—"
  }
  return `${value.toFixed(2)} m`
}

export function playerFormatTraversalEligible(
  eligible: boolean | null
): string {
  if (eligible === null) {
    return "—"
  }
  return eligible ? "Yes" : "No"
}

export function playerFormatDurationMs(ms: number): string {
  return `${ms.toFixed(2)} ms`
}

export function playerFormatTileRestingSupported(
  supported: boolean | null
): string {
  if (supported === null) {
    return "—"
  }
  return supported ? "Yes" : "No"
}

export function playerFormatSpawnRecoveryStatus(status: string | null): string {
  if (!status || status === "none") {
    return "—"
  }
  const labels: Record<string, string> = {
    applied: "Recovered to spawn",
    "no-valid-tile": "No valid spawn",
    "skipped-active-roll": "Skipped (rolling)",
  }
  return labels[status] ?? status
}
