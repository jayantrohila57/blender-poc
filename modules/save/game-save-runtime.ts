import {
  abilityRestoreSessionDocument,
  abilitySerializeSessionDocument,
} from "@modules/abilities"
import {
  type GameplayObjectiveDefinition,
  gameplayPickupSnapshot,
  gameplayQueuePlayerResetPolicy,
  gameplayRestorePlayerStateDocument,
  gameplaySerializePlayerStateDocument,
  useGameplayRuntime,
} from "@modules/gameplay"
import {
  playerRequestRespawn,
  playerSetInputBlocked,
  usePlayerStore,
} from "@modules/player"
import { resourcesRuntimeReset, useResourcesRuntime } from "@modules/resources"
import { VOXEL_CUBE_BODY } from "@modules/voxel"
import {
  type WorldFlatGroundProfile,
  worldBuildDocument,
  worldBuildFlatGround,
  worldIsSessionGameplayBlocked,
  worldLoadSessionDocument,
  worldPeekGameSession,
  worldSerializeActiveSessionDocument,
  worldTrailSnapshot,
  worldZoneSnapshot,
} from "@modules/world"
import {
  GAME_SAVE_VERSION,
  type GameCompletedRegion,
  type GameSaveSnapshot,
  type LoadedGameSave,
} from "./game-save.types"
import { gameAdvanceRegion, gameSaveCheckpoint } from "./game-save-manager"

function stableFrame() {
  if (worldIsSessionGameplayBlocked() || !worldPeekGameSession()) return null
  const frame = usePlayerStore.getState()
  if (
    (frame.motion.phase !== "idle" && frame.motion.phase !== "blocked") ||
    frame.supportTopYMeters === null
  )
    return null
  const player = gameplaySerializePlayerStateDocument()
  if (player.session.lifecycle !== "alive" || player.session.hp.current <= 0)
    return null
  return { frame, player }
}

/** Snapshot only settled poses; do not serialize ephemeral physics/timers. */
export function gameCaptureCheckpoint(
  levelId: string,
  completedRegions?: readonly GameCompletedRegion[]
): GameSaveSnapshot | null {
  const stable = stableFrame()
  if (!stable) return null
  const world = worldSerializeActiveSessionDocument()
  if (!world) return null
  const { frame, player } = stable
  const gameplay = useGameplayRuntime.getState()
  const { blocks, collectibles } = useResourcesRuntime.getState()
  return {
    version: GAME_SAVE_VERSION,
    levelId,
    completedRegions,
    world,
    player: {
      ...player,
      session: {
        ...player.session,
        modifiers: [],
        statusEffects: [],
        lastDamageAtMs: null,
        lifecycle: "alive",
      },
    },
    abilities: abilitySerializeSessionDocument(),
    pose: {
      tile: { ...frame.tilePosition },
      centerY: frame.position.y,
      orientation: { ...frame.orientationQuaternion },
    },
    checkpoint: gameplay.checkpointTile,
    objectives: gameplay.objectives,
    resources: { blocks, collectibles },
    trail: worldTrailSnapshot(),
    zones: worldZoneSnapshot(),
    pickups: gameplayPickupSnapshot(),
  }
}

/** Restore durable stores only after world hooks have reset the session. */
export function gameRestoreCheckpoint(snapshot: GameSaveSnapshot) {
  playerSetInputBlocked(true)
  gameplayQueuePlayerResetPolicy("lab_deterministic")
  const result = worldLoadSessionDocument(snapshot.world)
  if (!result.ok) throw new Error(`Cannot restore world: ${result.reason}`)
  const player = gameplayRestorePlayerStateDocument(
    snapshot.player,
    result.sessionGeneration
  )
  if (!player.ok) throw new Error("Cannot restore player progression.")
  abilityRestoreSessionDocument(snapshot.abilities)
  useGameplayRuntime.setState({
    checkpointTile: snapshot.checkpoint,
    objectives: snapshot.objectives,
    allObjectivesComplete:
      snapshot.objectives.length > 0 &&
      snapshot.objectives.every((o) => o.completed),
  })
  resourcesRuntimeReset(result.sessionGeneration)
  useResourcesRuntime.setState(snapshot.resources)
  if (
    !playerRequestRespawn(
      snapshot.pose.tile,
      snapshot.pose.orientation,
      snapshot.pose.centerY
    )
  )
    throw new Error("Cannot restore the saved position.")
}

/** Pure destination snapshot builder: no live-session mutation before the save commits. */
export function gameBuildRegionCheckpoint(
  source: GameSaveSnapshot,
  levelId: string,
  ground: WorldFlatGroundProfile,
  objectives?: readonly GameplayObjectiveDefinition[]
): GameSaveSnapshot {
  const built = worldBuildFlatGround(ground)
  return {
    ...source,
    levelId,
    completedRegions: [
      ...(source.completedRegions ?? []),
      {
        levelId: source.levelId,
        trail: source.trail,
        zones: source.zones,
        pickups: source.pickups,
      },
    ],
    world: worldBuildDocument(
      built.volume,
      built.bounds,
      built.configuredSpawnTile
    ),
    pose: {
      tile: { ...ground.spawn },
      centerY: VOXEL_CUBE_BODY.cubeHalfExtentMeters,
      orientation: { x: 0, y: 0, z: 0, w: 1 },
    },
    checkpoint: { ...ground.spawn },
    objectives: (
      objectives ?? [
        {
          id: "ground-destination",
          kind: "reach_tile",
          title: "Reach destination",
          tile: ground.destination,
          requiredFlag: ground.authored?.gate?.requiredFlag,
        },
      ]
    ).map((definition) => ({ definition, completed: false })),
    trail: { visited: [{ ...ground.spawn }], distanceMeters: 0, jumps: [] },
    zones: undefined,
    pickups: undefined,
  }
}

function currentStamp(): string | null {
  const stable = stableFrame(),
    session = worldPeekGameSession()
  if (!stable || !session) return null
  const { frame, player } = stable
  const resources = useResourcesRuntime.getState()
  const gameplay = useGameplayRuntime.getState()
  return JSON.stringify([
    session.getSessionGeneration(),
    session.getRevision(),
    frame.tilePosition,
    frame.position.y,
    frame.orientationQuaternion,
    player.progression,
    player.session.hp,
    player.session.ep,
    player.session.mp,
    abilitySerializeSessionDocument(),
    resources.blocks,
    resources.collectibles,
    gameplay.checkpointTile,
    gameplay.objectives,
    worldTrailSnapshot(),
    worldZoneSnapshot(),
    gameplayPickupSnapshot(),
  ])
}

export type GameSaveOutcome = "saved" | "unchanged" | "not-ready"

/** One serialized write at a time. Dirty detection avoids writing whole worlds when nothing changed. */
export function gameCreateSaveController(loaded: LoadedGameSave) {
  let revision = loaded.summary.revision
  let recovered = loaded.recovered
  let stamp: string | null = null
  let pending: Promise<GameSaveOutcome> | null = null
  let advancing = false
  async function save(force = false): Promise<GameSaveOutcome> {
    while (pending) {
      const result = await pending
      if (!force) return result
    }
    if (advancing) return "not-ready"
    const nextStamp = currentStamp()
    if (nextStamp === null) return "not-ready"
    if (!force && stamp === nextStamp) return "unchanged"
    const snapshot = gameCaptureCheckpoint(
      loaded.summary.levelId,
      loaded.snapshot?.completedRegions
    )
    if (!snapshot) return "not-ready"
    return writeCheckpoint(snapshot, nextStamp)
  }
  async function writeCheckpoint(
    snapshot: GameSaveSnapshot,
    nextStamp: string
  ): Promise<GameSaveOutcome> {
    const write = gameSaveCheckpoint(
      loaded.summary.id,
      revision,
      snapshot,
      recovered
    ).then((summary) => {
      revision = summary.revision
      recovered = false
      stamp = nextStamp
      return "saved" as const
    })
    pending = write
    try {
      return await write
    } finally {
      if (pending === write) pending = null
    }
  }
  async function advance(
    levelId: string,
    ground: WorldFlatGroundProfile,
    objectives?: readonly GameplayObjectiveDefinition[]
  ): Promise<LoadedGameSave> {
    if (advancing) throw new Error("Already entering the next region.")
    advancing = true
    try {
      await pending
      const source = gameCaptureCheckpoint(
        loaded.summary.levelId,
        loaded.snapshot?.completedRegions
      )
      if (!source) throw new Error("Stop moving before leaving the region.")
      if (recovered) {
        const restored = await gameSaveCheckpoint(
          loaded.summary.id,
          revision,
          source,
          true
        )
        revision = restored.revision
        recovered = false
      }
      const destination = gameBuildRegionCheckpoint(
        source,
        levelId,
        ground,
        objectives
      )
      const summary = await gameAdvanceRegion(
        loaded.summary.id,
        revision,
        source,
        destination
      )
      return { summary, snapshot: destination, recovered: false }
    } catch (error) {
      advancing = false
      throw error
    }
  }
  return {
    save,
    advance,
    waitForPending: async () => {
      await pending
    },
  }
}
