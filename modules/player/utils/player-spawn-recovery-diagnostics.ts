import type { VoxelTileCoord } from "@modules/voxel"
import type { PlayerSpawnRecoveryStatus } from "@modules/world"

export type PlayerSpawnRecoveryDiagnostic = {
  status: PlayerSpawnRecoveryStatus
  worldRevision: number
  fromTile: VoxelTileCoord | null
  toTile: VoxelTileCoord | null
}

let lastRecoveryDiagnostic: PlayerSpawnRecoveryDiagnostic | null = null
const listeners = new Set<() => void>()

export function playerRecordSpawnRecoveryDiagnostic(
  diagnostic: PlayerSpawnRecoveryDiagnostic
): void {
  lastRecoveryDiagnostic = diagnostic
  for (const listener of listeners) {
    listener()
  }
}

export function playerSubscribeSpawnRecoveryDiagnostics(
  listener: () => void
): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function playerPeekSpawnRecoveryDiagnostic(): PlayerSpawnRecoveryDiagnostic | null {
  return lastRecoveryDiagnostic
}

/** Clears the last spawn recovery diagnostic for session replacement. */
export function playerClearSpawnRecoveryDiagnostic(): void {
  lastRecoveryDiagnostic = null
  for (const listener of listeners) listener()
}
