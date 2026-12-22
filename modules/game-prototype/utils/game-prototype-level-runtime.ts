import { abilitiesRuntimeSetLevelAllowedIds } from "@modules/abilities"
import {
  type EnvironmentBiomeId,
  environmentGetBiomeDefinition,
} from "@modules/environment"
import {
  gameplayAttributesResetToDefaults,
  gameplayQueuePlayerResetPolicy,
  gameplayRegisterWorldHooks,
  gameplaySetLevelResourceDefaults,
} from "@modules/gameplay"
import {
  type PlayerMovementState,
  type PlayerTuning,
  playerSetInputBlocked,
  playerSetLevelMovementPolicy,
} from "@modules/player"
import type { VoxelBlockId } from "@modules/voxel"
import {
  worldAttachGameSession,
  worldAttemptAtomicSessionReplacement,
  worldDetachGameSession,
  worldIsSessionGameplayBlocked,
  worldSetLevelBlockPolicy,
  worldSubscribeSessionLifecycle,
} from "@modules/world"

type GamePrototypeLevelRules = Readonly<{
  biome: EnvironmentBiomeId
  blocks: readonly VoxelBlockId[]
  movements: readonly PlayerMovementState[]
  abilities: readonly string[]
  attributes: Readonly<{ hp: number; ep: number; mp: number }>
  movementOverrides?: Partial<PlayerTuning>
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
  function reset() {
    playerSetInputBlocked(true)
    gameplayQueuePlayerResetPolicy("lab_deterministic")
    const result = worldAttemptAtomicSessionReplacement({
      kind: "seeded-reset",
    })
    if (!result.ok) playerSetInputBlocked(false)
    return result
  }
  function dispose() {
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
  return { reset, dispose }
}
