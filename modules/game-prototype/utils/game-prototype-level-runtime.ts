import { abilitiesRuntimeSetLevelAllowedIds } from "@modules/abilities"
import {
  type EnvironmentBiomeId,
  environmentGetBiomeDefinition,
} from "@modules/environment"
import {
  gameplayAttributesResetToDefaults,
  gameplayInstallObjectives,
  gameplayQueuePlayerResetPolicy,
  gameplayRegisterWorldHooks,
  gameplaySetLevelResourceDefaults,
} from "@modules/gameplay"
import {
  type PlayerMovementState,
  type PlayerTuning,
  playerSetInputBlocked,
  playerSetLevelMovementPolicy,
  usePlayerStore,
} from "@modules/player"
import type { VoxelBlockId, VoxelTileCoord } from "@modules/voxel"
import {
  type WorldFlatGroundProfile,
  type WorldTrailDocument,
  worldAttachGameSession,
  worldAttemptAtomicSessionReplacement,
  worldBuildFlatGround,
  worldDetachGameSession,
  worldFlatGroundChunkKey,
  worldIsSessionGameplayBlocked,
  worldPeekGameSession,
  worldSetLevelBlockPolicy,
  worldSubscribeSessionLifecycle,
  worldSyncFlatGroundWindow,
  worldTrailRecord,
  worldTrailReset,
} from "@modules/world"

type GamePrototypeLevelRules = Readonly<{
  biome: EnvironmentBiomeId
  blocks: readonly VoxelBlockId[]
  movements: readonly PlayerMovementState[]
  abilities: readonly string[]
  attributes: Readonly<{ hp: number; ep: number; mp: number }>
  movementOverrides?: Partial<PlayerTuning>
  flatGround?: WorldFlatGroundProfile
}>

/** Scope registered content rules to the mounted level session. */
export function gamePrototypeMountLevel(profile: GamePrototypeLevelRules) {
  const floor = environmentGetBiomeDefinition(profile.biome).surface.primary
  if (!profile.blocks.includes(floor))
    throw new Error("Level must allow its biome floor")
  worldSetLevelBlockPolicy({ blocks: profile.blocks, floor })
  playerSetLevelMovementPolicy(profile.movements, profile.movementOverrides)
  abilitiesRuntimeSetLevelAllowedIds(profile.abilities)
  gameplaySetLevelResourceDefaults(profile.attributes)
  const unregisterGameplay = gameplayRegisterWorldHooks()
  worldAttachGameSession()
  const unsubscribeLifecycle = worldSubscribeSessionLifecycle(() => {
    if (!worldIsSessionGameplayBlocked()) playerSetInputBlocked(false)
  })
  let unsubscribeGround: (() => void) | undefined
  function stopGround() {
    unsubscribeGround?.()
    unsubscribeGround = undefined
    worldTrailReset()
  }
  function startGround(
    center?: VoxelTileCoord,
    savedTrail?: WorldTrailDocument
  ) {
    const ground = profile.flatGround
    if (!ground) return
    const session = worldPeekGameSession()
    if (!session) return
    unsubscribeGround?.()
    const initial = center ?? ground.spawn
    worldTrailReset(ground.spawn, savedTrail)
    worldSyncFlatGroundWindow(session.volume, ground, initial)
    let previous = initial
    let chunk = worldFlatGroundChunkKey(initial)
    unsubscribeGround = usePlayerStore.subscribe((state) => {
      if (
        worldPeekGameSession() !== session ||
        state.motion.phase === "respawning" ||
        state.supportTopYMeters === null
      )
        return
      const tile = state.tilePosition
      if (tile.tileX === previous.tileX && tile.tileZ === previous.tileZ) return
      if (
        Math.abs(tile.tileX - previous.tileX) +
          Math.abs(tile.tileZ - previous.tileZ) ===
        1
      )
        worldTrailRecord(previous, tile)
      previous = tile
      const next = worldFlatGroundChunkKey(tile)
      if (chunk !== next) {
        chunk = next
        worldSyncFlatGroundWindow(session.volume, ground, tile)
      }
    })
  }
  function reset() {
    stopGround()

    playerSetInputBlocked(true)
    gameplayQueuePlayerResetPolicy("lab_deterministic")
    const result = worldAttemptAtomicSessionReplacement(
      profile.flatGround
        ? { kind: "volume", ...worldBuildFlatGround(profile.flatGround) }
        : { kind: "seeded-reset" }
    )
    if (result.ok && profile.flatGround) {
      gameplayInstallObjectives([
        {
          id: "ground-destination",
          kind: "reach_tile",
          title: "Reach destination",
          tile: profile.flatGround.destination,
        },
      ])
      startGround()
    }
    if (!result.ok) playerSetInputBlocked(false)
    return result
  }
  function dispose() {
    stopGround()
    unsubscribeLifecycle()
    worldDetachGameSession()
    unregisterGameplay()
    worldSetLevelBlockPolicy(null)
    playerSetLevelMovementPolicy(null)
    abilitiesRuntimeSetLevelAllowedIds(null)
    gameplaySetLevelResourceDefaults(null)
    gameplayAttributesResetToDefaults()
    playerSetInputBlocked(false)
  }
  return { reset, dispose, stopGround, startGround }
}
