import type { AbilityResourceCosts } from "@modules/abilities/abilities.types"
import type { GameplayElementId } from "@modules/gameplay/gameplay-element-id.types"
import type { GameplayPlayerAttributesSnapshot } from "@modules/gameplay/gameplay-player-attributes.types"
import { useGameplayPlayerAttributes } from "@modules/gameplay/stores/gameplay-player-attributes-store"

export function abilityElementCostsAffordable(
  snap: GameplayPlayerAttributesSnapshot,
  elementPoints: AbilityResourceCosts["elementPoints"]
): boolean {
  if (!elementPoints) return true
  for (const [elementId, need] of Object.entries(elementPoints)) {
    if (!need) continue
    const have = snap.elements[elementId as GameplayElementId]?.points ?? 0
    if (have < need) return false
  }
  return true
}

export function abilityCommitElementCosts(
  elementPoints: AbilityResourceCosts["elementPoints"]
): void {
  if (!elementPoints) return
  const state = useGameplayPlayerAttributes.getState()
  const elements = { ...state.elements }
  for (const [elementId, need] of Object.entries(elementPoints)) {
    if (!need) continue
    const id = elementId as GameplayElementId
    const current = elements[id]
    elements[id] = {
      ...current,
      points: Math.max(0, current.points - need),
    }
  }
  useGameplayPlayerAttributes.setState({ elements })
}
