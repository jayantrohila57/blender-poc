import type {
  AbilityActivateResult,
  AbilityActivationContext,
  AbilityDefinition,
} from "@modules/abilities/abilities.types"
import { abilitiesPeekRuntime } from "@modules/abilities/stores/abilities-runtime-store"
import {
  abilityCanAffordCosts,
  abilityResolveCosts,
} from "@modules/abilities/utils/ability-resource-bridge"
import {
  abilityValidatePlayerActivation,
  abilityValidateRuntimeGate,
} from "@modules/abilities/utils/ability-validate-activation-gates"
import { gameplayAttributesPeekSnapshot } from "@modules/gameplay/utils/gameplay-player-attributes-api"
import { usePlayerStore } from "@modules/player/stores/player-store"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import { playerIsometricCardinalToTileDelta } from "@modules/player/utils/player-isometric-cardinal-to-tile-delta"

function directionToTileDelta(direction: PlayerInputDirection): {
  tileX: number
  tileZ: number
} {
  return playerIsometricCardinalToTileDelta(direction)
}

export function abilityResolveTargetTile(
  direction: PlayerInputDirection | null,
  rangeTiles: number
) {
  const frame = usePlayerStore.getState()
  if (!direction || rangeTiles <= 0) return frame.tilePosition
  const delta = directionToTileDelta(direction)
  return {
    tileX: frame.tilePosition.tileX + delta.tileX * rangeTiles,
    tileZ: frame.tilePosition.tileZ + delta.tileZ * rangeTiles,
  }
}

export function abilityValidateActivation(
  definition: AbilityDefinition,
  context: AbilityActivationContext
): AbilityActivateResult {
  const runtime = abilitiesPeekRuntime()
  const runtimeFail = abilityValidateRuntimeGate(runtime, definition, context)
  if (runtimeFail) return runtimeFail
  const snap = gameplayAttributesPeekSnapshot()
  const costs = abilityResolveCosts(definition)
  if (!abilityCanAffordCosts(costs)) {
    return { ok: false, reason: "insufficient-resources" }
  }
  const playerFail = abilityValidatePlayerActivation(definition, snap, context)
  if (playerFail) return playerFail
  return { ok: true, detail: "validated" }
}
