import { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
import { worldSeedFlatPlayfieldFloor } from "@modules/world/utils/world-seed-flat-playfield-floor"
import { createWorldSparseVoxelStorage } from "@modules/world/utils/world-sparse-voxel-storage"
import { worldValidatePlayerSpawnClearance } from "@modules/world/utils/world-validate-spawn-clearance"
import { WORLD_DEFAULT_SPAWN_TILE } from "@modules/world/world.constants"
import type {
  WorldGameSession,
  WorldVoxelSnapshot,
  WorldVoxelStorage,
  WorldVoxelVolume,
} from "@modules/world/world-voxel.types"

export type WorldCreateGameSessionOptions = {
  storage?: WorldVoxelStorage
  seedFloor?: boolean
}

export function worldCreateGameSession(
  options: WorldCreateGameSessionOptions = {}
): WorldGameSession {
  const { storage = createWorldSparseVoxelStorage(), seedFloor = true } =
    options
  const volume = createWorldVoxelVolume(storage)

  if (seedFloor) {
    worldSeedFlatPlayfieldFloor(volume)
    worldValidatePlayerSpawnClearance(volume, WORLD_DEFAULT_SPAWN_TILE)
  }

  return wrapGameSession(volume)
}

function wrapGameSession(volume: WorldVoxelVolume): WorldGameSession {
  return {
    volume,
    getRevision() {
      return volume.getRevision()
    },
    createSnapshot() {
      return volume.createSnapshot()
    },
  }
}

let activeGameSession: WorldGameSession | null = null

/** Idempotent: one authoritative session per browser game lifecycle. */
export function worldInitGameSession(): WorldGameSession {
  if (activeGameSession) {
    return activeGameSession
  }

  activeGameSession = worldCreateGameSession()
  return activeGameSession
}

export function worldPeekGameSession(): WorldGameSession | null {
  return activeGameSession
}

export function worldGetGameSession(): WorldGameSession {
  if (!activeGameSession) {
    throw new Error(
      "World game session is not initialized. Call worldInitGameSession() first."
    )
  }

  return activeGameSession
}

/** @internal Test isolation — not for production routes. */
export function worldDisposeGameSessionForTests(): void {
  activeGameSession = null
}

/** Detached session for unit tests (does not mutate the global singleton). */
export function worldCreateIsolatedGameSession(
  options: WorldCreateGameSessionOptions = {}
): WorldGameSession {
  return worldCreateGameSession(options)
}

export function worldCreateSnapshotFromSession(
  session: WorldGameSession = worldGetGameSession()
): WorldVoxelSnapshot {
  return session.createSnapshot()
}