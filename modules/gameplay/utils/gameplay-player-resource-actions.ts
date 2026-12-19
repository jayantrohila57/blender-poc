import type { GameplayEnergyActionId } from "@modules/gameplay/gameplay-player-attributes.constants"
import { useGameplayPlayerAttributes } from "@modules/gameplay/stores/gameplay-player-attributes-store"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import {
  gameplayAttributesConsumeEnergy,
  gameplayAttributesPeekSnapshot,
} from "@modules/gameplay/utils/gameplay-player-attributes-api"
import { gameplayPlayerHasEnergyBlock } from "@modules/gameplay/utils/gameplay-player-status"
import { gameplayPeekScenarioEnergyActionCost } from "@modules/gameplay/utils/gameplay-scenario-attribute-session"
import type {
  PlayerResourceActionHandler,
  PlayerResourceActionId,
} from "@modules/player/player-resource-action.types"
import { playerRegisterResourceActionHandler } from "@modules/player/utils/player-resource-action-bridge"

const ACTION_BY_PLAYER_ID: Readonly<
  Record<PlayerResourceActionId, GameplayEnergyActionId | null>
> = {
  jump: "jump",
  swimBurst: "swimBurst",
}

function energyCostForAction(actionId: GameplayEnergyActionId): number {
  const base = gameplayPeekScenarioEnergyActionCost(actionId)
  if (base <= 0) return 0
  const mult =
    gameplayAttributesPeekSnapshot().propertiesResolved.abilityCostMultiplier
  return Math.max(0, Math.ceil(base * Math.max(0, mult)))
}

export function gameplayAttributesCanPerformEnergyAction(
  actionId: GameplayEnergyActionId
): boolean {
  const cost = energyCostForAction(actionId)
  if (cost <= 0) return true
  const state = useGameplayPlayerAttributes.getState()
  if (state.lifecycle === "dead") return false
  if (gameplayPlayerHasEnergyBlock(state)) return false
  return state.ep.current >= cost
}

export function gameplayAttributesCommitEnergyAction(
  actionId: GameplayEnergyActionId
): boolean {
  const cost = energyCostForAction(actionId)
  if (cost <= 0) return true
  if (!gameplayAttributesCanPerformEnergyAction(actionId)) {
    gameplayPublish({
      kind: "ability.failed",
      detail: `energy:action:${actionId}`,
    })
    return false
  }
  return gameplayAttributesConsumeEnergy(cost, `action:${actionId}`)
}

const playerResourceHandler: PlayerResourceActionHandler = {
  canStart(actionId) {
    const mapped = ACTION_BY_PLAYER_ID[actionId]
    if (!mapped) return true
    return gameplayAttributesCanPerformEnergyAction(mapped)
  },
  commitOnStart(actionId) {
    const mapped = ACTION_BY_PLAYER_ID[actionId]
    if (!mapped) return true
    return gameplayAttributesCommitEnergyAction(mapped)
  },
}

export function gameplayRegisterPlayerResourceActions(): () => void {
  playerRegisterResourceActionHandler(playerResourceHandler)
  return () => playerRegisterResourceActionHandler(null)
}

/** @deprecated Prefer gameplayAttributesCommitEnergyAction at action start. */
export function gameplayTryConsumeEnergyForAction(
  actionId: GameplayEnergyActionId
): boolean {
  return gameplayAttributesCommitEnergyAction(actionId)
}
