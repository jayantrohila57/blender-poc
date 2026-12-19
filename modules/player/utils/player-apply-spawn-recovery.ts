import type {
  PlayerOrientationQuaternion,
  PlayerTilePosition,
} from "@modules/player/player.types"
import { usePlayerStore } from "@modules/player/stores/player-store"
import { playerEvaluateTileRestingValidity } from "@modules/player/utils/player-evaluate-tile-resting-validity"
import { playerRecordSpawnRecoveryDiagnostic } from "@modules/player/utils/player-spawn-recovery-diagnostics"
import {
  worldAcquireRollValidationContext,
  worldDeriveRestingWorldPositionForTile,
} from "@modules/world"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

const identityOrientation: PlayerOrientationQuaternion = {
  x: 0,
  y: 0,
  z: 0,
  w: 1,
}

export type PlayerApplySpawnRecoveryResult =
  | {
      applied: false
      status: "skipped-active-roll" | "unchanged" | "deferred-fall"
    }
  | {
      applied: true
      status: "applied" | "no-valid-tile" | "out-of-world"
      tile: PlayerTilePosition | null
    }

let lastRecoveryDiagnosticKey: string | null = null

function playerRecoveryDiagnosticKey(
  diagnostic: Parameters<typeof playerRecordSpawnRecoveryDiagnostic>[0]
): string {
  return [
    diagnostic.status,
    diagnostic.worldRevision,
    diagnostic.fromTile!.tileX,
    diagnostic.fromTile!.tileZ,
    diagnostic.toTile?.tileX ?? "tx",
    diagnostic.toTile?.tileZ ?? "tz",
  ].join("|")
}

function playerMaybeRecordSpawnRecoveryDiagnostic(
  diagnostic: Parameters<typeof playerRecordSpawnRecoveryDiagnostic>[0]
): void {
  const key = playerRecoveryDiagnosticKey(diagnostic)
  if (key === lastRecoveryDiagnosticKey) {
    return
  }
  lastRecoveryDiagnosticKey = key
  playerRecordSpawnRecoveryDiagnostic(diagnostic)
}

/** Resets deduplication state when the world session is replaced. */
export function playerResetSpawnRecoveryDedupe(): void {
  lastRecoveryDiagnosticKey = null
}

export function playerApplySpawnRecovery(
  session: WorldGameSession,
  options: { force?: boolean } = {}
): PlayerApplySpawnRecoveryResult {
  const state = usePlayerStore.getState()

  if (!options.force) {
    if (
      state.movementState === "rolling" ||
      state.movementState === "settling" ||
      state.movementState === "falling" ||
      state.movementState === "landing"
    ) {
      playerMaybeRecordSpawnRecoveryDiagnostic({
        status: "skipped-active-roll",
        worldRevision: session.getRevision(),
        fromTile: { ...state.tilePosition },
        toTile: null,
      })
      return { applied: false, status: "skipped-active-roll" }
    }
  }

  const currentValidity = playerEvaluateTileRestingValidity(
    state.tilePosition,
    session
  )
  if (!options.force && currentValidity.supported) {
    return { applied: false, status: "unchanged" }
  }

  if (state.movementState === "idle" && !options.force) {
    playerMaybeRecordSpawnRecoveryDiagnostic({
      status: "deferred-fall",
      worldRevision: session.getRevision(),
      fromTile: { ...state.tilePosition },
      toTile: null,
    })
    return { applied: false, status: "deferred-fall" }
  }

  const resolvedTile = session.getSpawnState().resolvedTile
  if (!resolvedTile) {
    playerMaybeRecordSpawnRecoveryDiagnostic({
      status: "no-valid-tile",
      worldRevision: session.getRevision(),
      fromTile: { ...state.tilePosition },
      toTile: null,
    })
    return { applied: true, status: "no-valid-tile", tile: null }
  }

  const derived = worldDeriveRestingWorldPositionForTile(
    worldAcquireRollValidationContext(session),
    resolvedTile
  )
  const position =
    derived.kind === "supported" ? derived.position : derived.nominalPosition
  const recoveryStatus = options.force ? "out-of-world" : "applied"
  usePlayerStore.setState({
    tilePosition: { ...resolvedTile },
    position,
    orientationQuaternion: { ...identityOrientation },
    movementState: "idle",
    groundSupportState: "grounded",
    supportTopYMeters:
      derived.kind === "supported" ? derived.supportTopYMeters : null,
    verticalVelocityMetersPerSecond: 0,
    fallStartCenterYMeters: null,
    speedMetersPerSecond: 0,
    isRolling: false,
  })
  playerMaybeRecordSpawnRecoveryDiagnostic({
    status: recoveryStatus,
    worldRevision: session.getRevision(),
    fromTile: { ...state.tilePosition },
    toTile: { ...resolvedTile },
  })

  return {
    applied: true,
    status: recoveryStatus,
    tile: resolvedTile,
  }
}

export function playerApplySpawnRecoveryIfNeeded(
  session: WorldGameSession
): PlayerApplySpawnRecoveryResult {
  return playerApplySpawnRecovery(session)
}
