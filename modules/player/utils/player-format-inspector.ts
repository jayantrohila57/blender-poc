import { PHYSICS_WORLD } from "@modules/physics"
import type {
  PlayerGroundSupportState,
  PlayerMovementState,
} from "@modules/player/player.types"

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
  landing: "Landing",
  rolling: "Rolling",
  settling: "Settling",
}

const GROUND_SUPPORT_LABELS: Record<PlayerGroundSupportState, string> = {
  falling: "Falling",
  grounded: "Grounded",
  landing: "Landing",
  unsupported: "Unsupported",
}

export function playerFormatMovementState(state: PlayerMovementState): string {
  return MOVEMENT_STATE_LABELS[state]
}

export function playerFormatGroundSupportState(
  state: PlayerGroundSupportState
): string {
  return GROUND_SUPPORT_LABELS[state]
}

export function playerFormatGravityMetersPerSecondSquared(): string {
  return `${PHYSICS_WORLD.gravityMetersPerSecondSquared.toFixed(2)} m/s² (Rapier)`
}

export function playerFormatVerticalVelocity(metersPerSecond: number): string {
  return `${metersPerSecond.toFixed(2)} m/s`
}

export function playerFormatFallDistanceMeters(
  fallStartCenterYMeters: number | null,
  positionY: number
): string {
  if (fallStartCenterYMeters === null) {
    return "—"
  }
  return `${Math.max(0, fallStartCenterYMeters - positionY).toFixed(2)} m`
}

export function playerFormatLandingDiagnostic(
  diagnostic: {
    supportTopYMeters: number
    verticalSpeedMetersPerSecond: number
    fallDistanceMeters: number
  } | null
): string {
  if (!diagnostic) {
    return "—"
  }
  return `Y ${diagnostic.supportTopYMeters.toFixed(2)} m · vy ${diagnostic.verticalSpeedMetersPerSecond.toFixed(2)} m/s · drop ${diagnostic.fallDistanceMeters.toFixed(2)} m`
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
    "deferred-fall": "Falling (no teleport)",
    "no-valid-tile": "No valid spawn",
    "out-of-world": "Out-of-world respawn",
    "skipped-active-roll": "Skipped (rolling)",
  }
  return labels[status] ?? status
}
