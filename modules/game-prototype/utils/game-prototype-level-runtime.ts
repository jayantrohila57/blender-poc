import { abilitiesRuntimeSetLevelAllowedIds } from "@modules/abilities"
import {
  type EnvironmentBiomeId,
  type EnvironmentDecorationPlacement,
  type EnvironmentLightShaft,
  environmentGetBiomeDefinition,
  environmentSetLevelBiome,
} from "@modules/environment"
import {
  type GameplayEncounter,
  type GameplayGroundFeature,
  type GameplayLevelResourceDefaults,
  type GameplayObjectiveDefinition,
  type GameplayPickupDocument,
  type GameplayPickupPlacement,
  gameplayAttributesResetToDefaults,
  gameplayEncountersReset,
  gameplayGroundFeaturesReset,
  gameplayInstallObjectives,
  gameplayPickupsReset,
  gameplayQueuePlayerResetPolicy,
  gameplayRegisterWorldHooks,
  gameplaySetLevelResourceDefaults,
  useGameplayPlayerAttributes,
  useGameplayRuntime,
} from "@modules/gameplay"
import {
  type PlayerMovementState,
  type PlayerTuning,
  playerSetInputBlocked,
  playerSetLevelMovementPolicy,
} from "@modules/player"
import type { VoxelBlockId, VoxelTileCoord } from "@modules/voxel"
import {
  type WorldFlatGroundProfile,
  type WorldTrailDocument,
  type WorldZoneDefinition,
  type WorldZoneDocument,
  worldAttachGameSession,
  worldAttemptAtomicSessionReplacement,
  worldBuildFlatGround,
  worldDetachGameSession,
  worldIsSessionGameplayBlocked,
  worldPeekGameSession,
  worldSetAuthoredGate,
  worldSetLevelBlockPolicy,
  worldSubscribeSessionLifecycle,
  worldTrailReset,
  worldZoneReset,
} from "@modules/world"

import { gamePrototypeBindGroundTraversal } from "./game-prototype-ground-traversal"

type GamePrototypeLevelRules = Readonly<{
  biome: EnvironmentBiomeId
  decorations?: readonly EnvironmentDecorationPlacement[]
  lightShafts?: readonly EnvironmentLightShaft[]
  blocks: readonly VoxelBlockId[]
  movements: readonly PlayerMovementState[]
  abilities: readonly string[]
  abilityUnlocks?: Readonly<Record<number, readonly string[]>>
  attributes: GameplayLevelResourceDefaults
  movementOverrides?: Partial<PlayerTuning>
  flatGround?: WorldFlatGroundProfile
  zones?: readonly WorldZoneDefinition[]
  pickups?: readonly GameplayPickupPlacement[]
  groundFeatures?: readonly GameplayGroundFeature[]
  encounters?: readonly GameplayEncounter[]
  objectives?: readonly GameplayObjectiveDefinition[]
}>

/** Scope registered content rules to the mounted level session. */
export function gamePrototypeMountLevel(profile: GamePrototypeLevelRules) {
  const floor = environmentGetBiomeDefinition(profile.biome).surface.primary
  if (!profile.blocks.includes(floor))
    throw new Error("Level must allow its biome floor")
  environmentSetLevelBiome(
    profile.biome,
    profile.decorations,
    profile.lightShafts
  )
  worldSetLevelBlockPolicy({ blocks: profile.blocks, floor })
  playerSetLevelMovementPolicy(profile.movements, profile.movementOverrides)
  abilitiesRuntimeSetLevelAllowedIds(profile.abilities)
  gameplaySetLevelResourceDefaults(profile.attributes)
  function syncUnlocks(level: number) {
    if (!profile.abilityUnlocks) return
    const unlocked = Object.entries(profile.abilityUnlocks)
      .filter(([required]) => level >= Number(required))
      .flatMap(([, abilities]) => abilities)
    abilitiesRuntimeSetLevelAllowedIds(
      [...profile.abilities, ...unlocked],
      true
    )
  }
  function syncGate() {
    const gate = profile.flatGround?.authored?.gate
    const session = worldPeekGameSession()
    if (gate && session)
      worldSetAuthoredGate(
        session.volume,
        gate,
        !!useGameplayPlayerAttributes.getState().grantedRewardIds[
          gate.requiredFlag
        ]
      )
  }
  const unsubscribeLevel = useGameplayPlayerAttributes.subscribe(
    (state, previous) => {
      if (state.level !== previous.level) syncUnlocks(state.level)
      if (
        state.grantedRewardIds !== previous.grantedRewardIds &&
        state.sessionGeneration === previous.sessionGeneration
      )
        syncGate()
    }
  )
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
    worldZoneReset()
    gameplayPickupsReset()
    gameplayGroundFeaturesReset()
    gameplayEncountersReset()
  }
  function startGround(
    center?: VoxelTileCoord,
    savedTrail?: WorldTrailDocument,
    savedZones?: WorldZoneDocument,
    savedPickups?: GameplayPickupDocument
  ) {
    const ground = profile.flatGround
    syncUnlocks(useGameplayPlayerAttributes.getState().level)
    if (!ground) return
    const session = worldPeekGameSession()
    if (!session) return
    unsubscribeGround?.()
    const initial = center ?? ground.spawn
    worldTrailReset(ground.spawn, savedTrail, Boolean(ground.authored))
    syncGate()
    worldZoneReset(profile.zones, initial, savedZones, savedTrail?.visited)
    gameplayPickupsReset(profile.pickups, savedPickups)
    gameplayGroundFeaturesReset(profile.groundFeatures)
    gameplayEncountersReset(profile.encounters)
    // Registry definitions are authoritative even for saves created before a level was finished.
    if (profile.objectives) {
      const old = useGameplayRuntime.getState().objectives
      const flags = useGameplayPlayerAttributes.getState().grantedRewardIds
      const objectives = profile.objectives.map((definition) => ({
        definition,
        completed: old.some(
          (entry) =>
            entry.definition.id === definition.id &&
            entry.completed &&
            (!definition.requiredFlag || flags[definition.requiredFlag])
        ),
      }))
      useGameplayRuntime.setState({
        objectives,
        allObjectivesComplete:
          objectives.length > 0 && objectives.every((entry) => entry.completed),
      })
    }
    unsubscribeGround = gamePrototypeBindGroundTraversal(
      session,
      ground,
      initial
    )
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
      gameplayInstallObjectives(
        profile.objectives ?? [
          {
            id: profile.flatGround.authored
              ? "cave-threshold"
              : "ground-destination",
            kind: "reach_tile",
            title: profile.flatGround.authored
              ? "Reach the Threshold"
              : "Reach destination",
            requiredFlag: profile.flatGround.authored?.gate?.requiredFlag,
            tile: profile.flatGround.destination,
          },
        ]
      )
      startGround()
    }
    if (!result.ok) playerSetInputBlocked(false)
    return result
  }
  function dispose() {
    stopGround()
    unsubscribeLifecycle()
    unsubscribeLevel()
    worldDetachGameSession()
    unregisterGameplay()
    environmentSetLevelBiome(null)
    worldSetLevelBlockPolicy(null)
    playerSetLevelMovementPolicy(null)
    abilitiesRuntimeSetLevelAllowedIds(null)
    gameplaySetLevelResourceDefaults(null)
    gameplayAttributesResetToDefaults()
    playerSetInputBlocked(false)
  }
  return { reset, dispose, stopGround, startGround }
}
