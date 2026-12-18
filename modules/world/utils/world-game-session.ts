import type { VoxelTileCoord } from "@modules/voxel"
import { worldCleanupSessionArtifacts } from "@modules/world/utils/world-cleanup-session-artifacts"
import { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
import { worldNotifyInspectorSnapshotChanged } from "@modules/world/utils/world-inspector-snapshot-subscribe"
import { worldNotifyActiveGameSessionChanged } from "@modules/world/utils/world-replace-active-game-session"
import { worldResetInspectorVolumeMetricsCacheForTests } from "@modules/world/utils/world-read-inspector-snapshot"
import { worldResolveSessionSpawn } from "@modules/world/utils/world-resolve-session-spawn"
import {
  worldInvokeSessionAfterReplaceHooks,
  worldInvokeSessionBeforeReplaceHooks,
  worldResetSessionReplacementHooksForTests,
} from "@modules/world/utils/world-session-replacement-hooks"
import { worldResetVolumeSyncListenersForTests } from "@modules/world/utils/world-volume-sync-listeners"
import {
  worldResetSessionLifecycleForTests,
  worldSessionLifecycleEnterPhase,
  worldSessionLifecycleOnCanvasAttach,
  worldSessionLifecycleOnCanvasDetach,
} from "@modules/world/utils/world-session-lifecycle"
import { worldSeedFlatPlayfieldFloor } from "@modules/world/utils/world-seed-flat-playfield-floor"
import { createWorldSparseVoxelStorage } from "@modules/world/utils/world-sparse-voxel-storage"
import {
  worldIsActiveRollMutationLocked,
  worldResetActiveRollMutationPolicyForTests,
} from "@modules/world/utils/world-roll-mutation-policy"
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

  return worldWrapGameSession(volume, spawnState)
}

export function worldCreateGameSessionFromVolume(
  volume: WorldVoxelVolume,
  configuredSpawnTile: VoxelTileCoord = WORLD_DEFAULT_SPAWN_TILE
): WorldGameSession {
  const spawnState = worldResolveSessionSpawn(volume, configuredSpawnTile)
  if (spawnState.resolvedTile === null) {
    throw new Error("No valid spawn tile in loaded volume.")
  }
  return worldWrapGameSession(volume, spawnState)
}

function worldWrapGameSession(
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
    worldSessionLifecycleOnCanvasAttach(activeGameSession.getSessionGeneration())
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
    worldNotifyActiveGameSessionChanged(null)
    worldSessionLifecycleOnCanvasDetach()
  }
  worldNotifyInspectorSnapshotChanged()
}

export type WorldAtomicSessionReplacementRequest =
  | { kind: "seeded-reset" }
  | {
      kind: "volume"
      volume: WorldVoxelVolume
      configuredSpawnTile: VoxelTileCoord
    }

export type WorldAtomicSessionReplacementResult =
  | { ok: true; sessionGeneration: number }
  | { ok: false; reason: "no-active-session" | "roll-mutation-locked" }

export function worldAttemptAtomicSessionReplacement(
  request: WorldAtomicSessionReplacementRequest
): WorldAtomicSessionReplacementResult {
  if (!activeGameSession || gameSessionAttachCount <= 0) {
    return { ok: false, reason: "no-active-session" }
  }

  if (worldIsActiveRollMutationLocked()) {
    return { ok: false, reason: "roll-mutation-locked" }
  }

  worldSessionLifecycleEnterPhase(
    request.kind === "seeded-reset" ? "resetting" : "loading",
    {
      sessionGeneration: activeGameSession.getSessionGeneration(),
      blockedReason:
        request.kind === "seeded-reset"
          ? "Resetting world session"
          : "Loading world session",
    }
  )

  worldInvokeSessionBeforeReplaceHooks()
  worldCleanupSessionArtifacts()

  const nextSession =
    request.kind === "seeded-reset"
      ? worldCreateGameSession()
      : worldCreateGameSessionFromVolume(
          request.volume,
          request.configuredSpawnTile
        )

  activeGameSession = nextSession
  worldNotifyActiveGameSessionChanged(nextSession)
  worldSessionLifecycleEnterPhase("initializing", {
    sessionGeneration: nextSession.getSessionGeneration(),
    blockedReason: "Session initializing",
  })
  worldInvokeSessionAfterReplaceHooks(nextSession)
  worldNotifyInspectorSnapshotChanged()

  return { ok: true, sessionGeneration: nextSession.getSessionGeneration() }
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
  worldNotifyActiveGameSessionChanged(null)
  worldResetSessionLifecycleForTests()
  worldResetActiveRollMutationPolicyForTests()
  worldResetSessionReplacementHooksForTests()
  worldResetVolumeSyncListenersForTests()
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