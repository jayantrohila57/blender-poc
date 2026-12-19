import type { GameplayPlayerAttributesState } from "@modules/gameplay/gameplay-player-attributes.types"
import { GAMEPLAY_STATUS_EFFECT_BY_ID } from "@modules/gameplay/gameplay-status-effect-registry"

export function gameplayPlayerHasEnergyBlock(
  state: Pick<GameplayPlayerAttributesState, "statusEffects">
): boolean {
  for (const instance of state.statusEffects) {
    const definition = GAMEPLAY_STATUS_EFFECT_BY_ID[instance.effectId]
    if (definition?.blocksEnergyActions) return true
  }
  return false
}
