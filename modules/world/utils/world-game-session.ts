import type { VoxelTileCoord } from "@modules/voxel"
import { worldCleanupSessionArtifacts } from "@modules/world/utils/world-cleanup-session-artifacts"
import { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
import {
  type WorldPlayableTileBounds,
  worldAreValidPlayableBounds,
  worldDerivePlayableTileBounds,
  worldIsValidCoordinate,
} from "@modules/world/utils/world-derive-playable-tile-bounds"
import { worldNotifyInspectorSnapshotChanged } from "@modules/world/utils/world-inspector-snapshot-subscribe"
import {
  worldGuardLevelVolume,
  worldLevelAcceptsVolume,
  worldLevelFloorBlock,
} from "@modules/world/utils/world-level-block-policy"
import {
  worldNotifyActiveGameSessionChanged,
  worldPeekGameSession,
  worldSetActiveGameSession,
} from "@modules/world/utils/world-replace-active-game-session"
import { worldResolveSessionSpawn } from "@modules/world/utils/world-resolve-session-spawn"
import { worldSeedFlatPlayfieldFloor } from "@modules/world/utils/world-seed-flat-playfield-floor"
import {
  worldSessionLifecycleEnterPhase,
  worldSessionLifecycleOnCanvasAttach,
  worldSessionLifecycleOnCanvasDetach,
} from "@modules/world/utils/world-session-lifecycle"
import {
  worldInvokeSessionAfterReplaceHooks,
  worldInvokeSessionBeforeReplaceHooks,
} from "@modules/world/utils/world-session-replacement-hooks"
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
  configuredSpawnTile?: VoxelTileCoord
}

let nextSessionGeneration = 0

export function worldCreateGameSession(
  options: WorldCreateGameSessionOptions = {}
): WorldGameSession {
  const {
    storage,
    seedFloor = true,
    configuredSpawnTile = WORLD_DEFAULT_SPAWN_TILE,
  } = options
  const volume = createWorldVoxelVolume(storage)

  if (seedFloor) {
    worldSeedFlatPlayfieldFloor(volume, worldLevelFloorBlock())
  }

  if (!worldLevelAcceptsVolume(volume))
    throw new Error("Level block policy rejected volume.")
  const spawnState = worldResolveSessionSpawn(volume, configuredSpawnTile)
  if (seedFloor && spawnState.resolvedTile === null) {
    throw new Error("No valid spawn tile on seeded playfield.")
  }

  return worldWrapGameSession(worldGuardLevelVolume(volume), spawnState)
}

export function worldCreateGameSessionFromVolume(
  volume: WorldVoxelVolume,
  configuredSpawnTile: VoxelTileCoord = WORLD_DEFAULT_SPAWN_TILE,
  bounds: WorldPlayableTileBounds = worldDerivePlayableTileBounds()
): WorldGameSession {
  if (
    !worldAreValidPlayableBounds(bounds) ||
    !worldIsValidCoordinate(configuredSpawnTile.tileX) ||
    !worldIsValidCoordinate(configuredSpawnTile.tileZ)
  ) {
    throw new RangeError("Invalid session bounds or spawn coordinates.")
  }
  if (!worldLevelAcceptsVolume(volume))
    throw new Error("Level block policy rejected volume.")
  const spawnState = worldResolveSessionSpawn(
    volume,
    { ...configuredSpawnTile },
    { ...bounds }
  )
  if (spawnState.resolvedTile === null) {
    throw new Error("No valid spawn tile in loaded volume.")
  }
  return worldWrapGameSession(worldGuardLevelVolume(volume), spawnState)
}

function worldWrapGameSession(
  volume: WorldVoxelVolume,
  initialSpawnState: ReturnType<typeof worldResolveSessionSpawn>
): WorldGameSession {
  nextSessionGeneration += 1
  const sessionGeneration = nextSessionGeneration
  const bounds = Object.freeze(initialSpawnState.playableTileBounds)
  let spawnState = initialSpawnState
  let spawnStateRevision = volume.getRevision()

  function worldEnsureSpawnStateFresh(): typeof spawnState {
    const revision = volume.getRevision()
    if (revision !== spawnStateRevision) {
      spawnState = worldResolveSessionSpawn(
        volume,
        spawnState.configuredTile,
        bounds
      )
      spawnStateRevision = revision
    }
    return spawnState
  }

  return {
    volume,
    bounds,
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

let gameSessionAttachCount = 0

/**
 * Binds the authoritative world volume to a mounted game canvas.
 * Ref-counted: multiple rig mounts share one session; disposal runs at zero.
 */
export function worldAttachGameSession(): WorldGameSession {
  gameSessionAttachCount += 1
  let activeGameSession = worldPeekGameSession()
  if (!activeGameSession) {
    activeGameSession = worldCreateGameSession()
    worldSetActiveGameSession(activeGameSession)
    worldSessionLifecycleOnCanvasAttach(
      activeGameSession.getSessionGeneration()
    )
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
    worldSetActiveGameSession(null)
    worldCleanupSessionArtifacts()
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
      bounds?: WorldPlayableTileBounds
    }

export type WorldAtomicSessionReplacementResult =
  | { ok: true; sessionGeneration: number }
  | {
      ok: false
      reason: "no-active-session" | "invalid-spawn" | "level-block-disallowed"
    }

export function worldAttemptAtomicSessionReplacement(
  request: WorldAtomicSessionReplacementRequest
): WorldAtomicSessionReplacementResult {
  const activeGameSession = worldPeekGameSession()
  if (!activeGameSession || gameSessionAttachCount <= 0) {
    return { ok: false, reason: "no-active-session" }
  }

  if (request.kind === "volume" && !worldLevelAcceptsVolume(request.volume)) {
    return { ok: false, reason: "level-block-disallowed" }
  }

  // Prepare before interrupting the active simulation: failed loads are atomic.
  let nextSession: WorldGameSession
  try {
    nextSession =
      request.kind === "seeded-reset"
        ? worldCreateGameSession()
        : worldCreateGameSessionFromVolume(
            request.volume,
            request.configuredSpawnTile,
            request.bounds
          )
  } catch {
    return { ok: false, reason: "invalid-spawn" }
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

  worldSetActiveGameSession(nextSession)
  worldSessionLifecycleEnterPhase("initializing", {
    sessionGeneration: nextSession.getSessionGeneration(),
    blockedReason: "Session initializing",
  })
  worldNotifyActiveGameSessionChanged(nextSession)
  worldInvokeSessionAfterReplaceHooks(nextSession)
  worldNotifyInspectorSnapshotChanged()

  return { ok: true, sessionGeneration: nextSession.getSessionGeneration() }
}

/** @deprecated Prefer `worldAttachGameSession` with paired detach. */
export function worldInitGameSession(): WorldGameSession {
  return worldAttachGameSession()
}

export { worldPeekGameSession } from "@modules/world/utils/world-replace-active-game-session"

export function worldGetGameSession(): WorldGameSession {
  const activeGameSession = worldPeekGameSession()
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

export function worldCreateSnapshotFromSession(
  session: WorldGameSession = worldGetGameSession()
): WorldVoxelSnapshot {
  return session.createSnapshot()
}
