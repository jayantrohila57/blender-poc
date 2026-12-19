import type { PlayerOrientationQuaternion } from "@modules/player/player.types"
import { usePlayerStore } from "@modules/player/stores/player-store"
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

export function playerInitFromWorldSpawn(session: WorldGameSession): boolean {
  const resolvedTile = session.getSpawnState().resolvedTile
  if (!resolvedTile) {
    return false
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
    groundSupportState: "grounded",
    supportTopYMeters:
      derived.kind === "supported" ? derived.supportTopYMeters : null,
    verticalVelocityMetersPerSecond: 0,
    fallStartCenterYMeters: null,
    speedMetersPerSecond: 0,
    isRolling: false,
  })
  return true
}
