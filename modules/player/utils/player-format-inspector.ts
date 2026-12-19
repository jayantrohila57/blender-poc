import type {
  PlayerImmersion,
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
  jumping: "Jumping",
  climbing: "Climbing",
  swimming: "Swimming",
  sliding: "Sliding",
  respawning: "Respawning",
  blocked: "Blocked",
}

export function playerFormatImmersionFraction(fraction: number): string {
  return `${Math.round(fraction * 100)}%`
}

export function playerFormatImmersion(immersion: PlayerImmersion): string {
  if (immersion.fraction <= 0) return "Dry"
  const parts = [
    playerFormatImmersionFraction(immersion.fraction),
    `buoy ${immersion.buoyancy.toFixed(2)}`,
    `×${immersion.speedFactor.toFixed(2)}`,
  ]
  if (immersion.currentX !== 0 || immersion.currentZ !== 0)
    parts.push(`flow ${immersion.currentX},${immersion.currentZ}`)
  if (immersion.surfaceY !== null)
    parts.push(`surface ${immersion.surfaceY.toFixed(2)} m`)
  return parts.join(" · ")
}

export function playerFormatMovementState(state: PlayerMovementState): string {
  return MOVEMENT_STATE_LABELS[state]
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
    boundary: "Playfield edge",
    ceiling: "Overhead clearance",
    wall: "Step too high",
    ledge: "Drops disabled",
  }
  return labels[reason] ?? reason
}

export function playerFormatSupportTopYMeters(value: number | null): string {
  if (value === null) {
    return "—"
  }
  return `${value.toFixed(2)} m`
}

export function playerFormatDurationMs(ms: number): string {
  return `${ms.toFixed(2)} ms`
}

export function playerFormatSpawnRecoveryStatus(status: string | null): string {
  if (!status || status === "none") {
    return "—"
  }
  const labels: Record<string, string> = {
    applied: "Recovered to spawn",
    "no-valid-tile": "No valid spawn",
    "out-of-world": "Out-of-world respawn",
  }
  return labels[status] ?? status
}
