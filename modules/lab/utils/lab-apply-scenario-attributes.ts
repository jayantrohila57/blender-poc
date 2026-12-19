import { gameplayApplyPlayerTuningFromAttributes } from "@modules/gameplay/utils/gameplay-player-tuning-sync"
import { gameplayApplyScenarioAttributeProfile } from "@modules/gameplay/utils/gameplay-scenario-attribute-session"
import { labScenarioAttributeProfile } from "@modules/lab/lab-scenario-attribute-profiles"

export function labApplyScenarioAttributeProfile(scenarioId: string): void {
  gameplayApplyScenarioAttributeProfile(
    scenarioId,
    labScenarioAttributeProfile(scenarioId)
  )
  gameplayApplyPlayerTuningFromAttributes()
}
