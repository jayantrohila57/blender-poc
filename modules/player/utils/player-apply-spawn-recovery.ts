import { usePlayerStore } from "@modules/player/stores/player-store"
import type {
  PlayerOrientationQuaternion,
  PlayerTilePosition,
} from "@modules/player/player.types"
import { playerEvaluateTileRestingValidity } from "@modules/player/utils/player-evaluate-tile-resting-validity"
import { playerRecordSpawnRecoveryDiagnostic } from "@modules/player/utils/player-spawn-recovery-diagnostics"
import type { WorldGameSession } from "@modules/world/world-voxel.types"
import {
  worldAcquireRollValidationContext,
  worldDeriveRestingWorldPositionForTile,
} from "@modules/world"

const identityOrientation: PlayerOrientationQuaternion = {
  x: 0,
  y: 0,
  z: 0,
  w: 1,
}

export type PlayerApplySpawnRecoveryResult =
  | { applied: false; status: "skipped-active-roll" | "unchanged" }
  | {
      applied: true
      status: "applied" | "no-valid-tile"
      tile: PlayerTilePosition | null
    }

export function playerApplySpawnRecovery(
  session: WorldGameSession
): PlayerApplySpawnRecoveryResult {
  const state = usePlayerStore.getState()
  if (state.movementState === "rolling" || state.movementState === "settling") {
    playerRecordSpawnRecoveryDiagnostic({
      status: "skipped-active-roll",
      worldRevision: session.getRevision(),
      fromTile: { ...state.tilePosition },
      toTile: null,
    })
    return { applied: false, status: "skipped-active-roll" }
  }

  const currentValidity = playerEvaluateTileRestingValidity(
    state.tilePosition,
    session
  )
  if (currentValidity.supported) {
    return { applied: false, status: "unchanged" }
  }

  const resolvedTile = session.getSpawnState().resolvedTile
  if (!resolvedTile) {
    playerRecordSpawnRecoveryDiagnostic({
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
  usePlayerStore.setState({
    tilePosition: { ...resolvedTile },
    position,
    orientationQuaternion: { ...identityOrientation },
    movementState: "idle",
    speedMetersPerSecond: 0,
    isRolling: false,
  })
  playerRecordSpawnRecoveryDiagnostic({
    status: "applied",
    worldRevision: session.getRevision(),
    fromTile: { ...state.tilePosition },
    toTile: { ...resolvedTile },
  })

  return { applied: true, status: "applied", tile: resolvedTile }
}