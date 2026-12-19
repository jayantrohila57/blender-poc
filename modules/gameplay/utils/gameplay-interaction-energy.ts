import type { GameplayEnergyActionId } from "@modules/gameplay/gameplay-player-attributes.constants"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import {
  gameplayAttributesCanPerformEnergyAction,
  gameplayAttributesCommitEnergyAction,
} from "@modules/gameplay/utils/gameplay-player-resource-actions"
import { gameplayPeekActiveScenarioId } from "@modules/gameplay/utils/gameplay-scenario-attribute-session"

type InteractionOk = { ok: true; detail: string }
type InteractionFail = { ok: false; reason: string }

export function gameplayPlaceBlockEnergyActionId(): GameplayEnergyActionId {
  return gameplayPeekActiveScenarioId() === "interaction-bridge-build"
    ? "constructBlock"
    : "placeBlock"
}

export function gameplayInteractionWithEnergyCost<
  T extends InteractionOk | InteractionFail,
>(actionId: GameplayEnergyActionId, run: () => T): T {
  if (!gameplayAttributesCanPerformEnergyAction(actionId)) {
    gameplayPublish({
      kind: "ability.failed",
      detail: `energy:action:${actionId}`,
    })
    return { ok: false, reason: "insufficient-energy" } as T
  }
  const result = run()
  if (result.ok) gameplayAttributesCommitEnergyAction(actionId)
  return result
}
