import { worldNotifyInspectorSnapshotChanged } from "@modules/world/utils/world-inspector-snapshot-subscribe"
import { worldResetInspectorVolumeMetricsCacheForTests } from "@modules/world/utils/world-read-inspector-snapshot"
import { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
import { worldResolveSessionSpawn } from "@modules/world/utils/world-resolve-session-spawn"
import { worldSeedFlatPlayfieldFloor } from "@modules/world/utils/world-seed-flat-playfield-floor"
import { createWorldSparseVoxelStorage } from "@modules/world/utils/world-sparse-voxel-storage"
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
  configuredSpawnTile?: typeof WORLD_DEFAULT_SPAWN_TILE
}

let nextSessionGeneration = 0

export function worldCreateGameSession(
  options: WorldCreateGameSessionOptions = {}
): WorldGameSession {
  const {
    storage = createWorldSparseVoxelStorage(),
    seedFloor = true,
    configuredSpawnTile = WORLD_DEFAULT_SPAWN_TILE,
  } = options
  const volume = createWorldVoxelVolume(storage)

  if (seedFloor) {
    worldSeedFlatPlayfieldFloor(volume)
  }

  const spawnState = worldResolveSessionSpawn(volume, configuredSpawnTile)
  if (seedFloor && spawnState.resolvedTile === null) {
    throw new Error("No valid spawn tile on seeded playfield.")
  }

  return wrapGameSession(volume, spawnState)
}

function wrapGameSession(
  volume: WorldVoxelVolume,
  initialSpawnState: ReturnType<typeof worldResolveSessionSpawn>
): WorldGameSession {
  nextSessionGeneration += 1
  const sessionGeneration = nextSessionGeneration
  let spawnState = initialSpawnState
  let spawnStateRevision = volume.getRevision()

  function worldEnsureSpawnStateFresh(): typeof spawnState {
    const revision = volume.getRevision()
    if (revision !== spawnStateRevision) {
      spawnState = worldResolveSessionSpawn(
        volume,
        spawnState.configuredTile
      )
      spawnStateRevision = revision
    }
    return spawnState
  }

  return {
    volume,
    getRevision() {
      return volume.getRevision()
    },
    getSessionGeneration() {
      return sessionGeneration
    },
    getSpawnState() {
      return worldEnsureSpawnStateFresh()
    },
    createSnapshot() {
      return volume.createSnapshot()
    },
  }
}

let activeGameSession: WorldGameSession | null = null
let gameSessionAttachCount = 0

/**
 * Binds the authoritative world volume to a mounted game canvas.
 * Ref-counted: multiple rig mounts share one session; disposal runs at zero.
 */
export function worldAttachGameSession(): WorldGameSession {
  gameSessionAttachCount += 1
  if (!activeGameSession) {
    activeGameSession = worldCreateGameSession()
  }
  worldNotifyInspectorSnapshotChanged()
  return activeGameSession
}

export function worldDetachGameSession(): void {
  if (gameSessionAttachCount <= 0) {
    return
  }

  gameSessionAttachCount -= 1
  if (gameSessionAttachCount === 0) {
    activeGameSession = null
  }
  worldNotifyInspectorSnapshotChanged()
}

/** @deprecated Prefer `worldAttachGameSession` with paired detach. */
export function worldInitGameSession(): WorldGameSession {
  return worldAttachGameSession()
}

export function worldPeekGameSession(): WorldGameSession | null {
  return activeGameSession
}

export function worldGetGameSession(): WorldGameSession {
  if (!activeGameSession) {
    throw new Error(
      "World game session is not initialized. Call worldAttachGameSession() first."
    )
  }

  return activeGameSession
}

export function worldPeekGameSessionAttachCount(): number {
  return gameSessionAttachCount
}

/** @internal Test isolation — not for production routes. */
export function worldDisposeGameSessionForTests(): void {
  activeGameSession = null
  gameSessionAttachCount = 0
  nextSessionGeneration = 0
  worldResetInspectorVolumeMetricsCacheForTests()
  worldNotifyInspectorSnapshotChanged()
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