import {
  abilitiesRuntimeBindSession,
  abilitiesRuntimeResetProgression,
} from "@modules/abilities"
import { gameplayRuntimeReset } from "@modules/gameplay/stores/gameplay-runtime-store"
import { gameplayResetDeathLatch } from "@modules/gameplay/utils/gameplay-death"
import { gameplayResetEntities } from "@modules/gameplay/utils/gameplay-entity-session"
import {
  gameplayEventLogReset,
  gameplayPublish,
} from "@modules/gameplay/utils/gameplay-event-log"
import { gameplayResetGravityZone } from "@modules/gameplay/utils/gameplay-gravity-zone"
import { gameplayApplyFallDamage } from "@modules/gameplay/utils/gameplay-hazards"
import { gameplayResetTileProbe } from "@modules/gameplay/utils/gameplay-observe-player"
import { gameplayAttributesRegenReset } from "@modules/gameplay/utils/gameplay-player-attributes-regen"
import {
  gameplayConsumePlayerResetPolicy,
  gameplayPlayerAttributesApplyResetPolicy,
} from "@modules/gameplay/utils/gameplay-player-reset-policy"
import { gameplayRegisterPlayerResourceActions } from "@modules/gameplay/utils/gameplay-player-resource-actions"
import { gameplayRegisterPlayerTuningSync } from "@modules/gameplay/utils/gameplay-player-tuning-sync"
import { gameplayClearScenarioAttributeSession } from "@modules/gameplay/utils/gameplay-scenario-attribute-session"
import { gameplayResetPlayerStatusTicks } from "@modules/gameplay/utils/gameplay-status-effect-tick"
import {
  playerPeekLandingDiagnostic,
  playerSubscribeLandingDiagnostics,
} from "@modules/player/utils/player-landing-diagnostics"
import {
  worldRegisterSessionAfterReplace,
  worldRegisterSessionBeforeReplace,
} from "@modules/world"

let registered = false

export function gameplayRegisterWorldHooks(): () => void {
  if (registered) return () => {}
  registered = true

  const unregisterResourceActions = gameplayRegisterPlayerResourceActions()
  const unregisterTuningSync = gameplayRegisterPlayerTuningSync()

  const before = worldRegisterSessionBeforeReplace(() => {
    abilitiesRuntimeResetProgression()
    gameplayResetTileProbe()
    gameplayResetDeathLatch()
    gameplayResetEntities()
    gameplayAttributesRegenReset()
    gameplayResetPlayerStatusTicks()
    gameplayResetGravityZone()
    gameplayClearScenarioAttributeSession()
  })
  const after = worldRegisterSessionAfterReplace((session) => {
    const generation = session.getSessionGeneration()
    abilitiesRuntimeBindSession(generation)
    const resetPolicy = gameplayConsumePlayerResetPolicy()
    gameplayEventLogReset(generation)
    gameplayRuntimeReset(generation)
    gameplayPlayerAttributesApplyResetPolicy(generation, resetPolicy)
    gameplayPublish({
      kind: "session.reset",
      detail: `${generation}:${resetPolicy}`,
    })
  })

  const landing = playerSubscribeLandingDiagnostics(() => {
    const diagnostic = playerPeekLandingDiagnostic()
    if (!diagnostic) return
    gameplayPublish({
      kind: "player.landed",
      detail: `${diagnostic.fallDistanceMeters.toFixed(2)}m`,
    })
    gameplayApplyFallDamage(diagnostic.fallDistanceMeters)
  })

  return () => {
    before()
    after()
    landing()
    gameplayResetDeathLatch()
    unregisterResourceActions()
    unregisterTuningSync()
    registered = false
  }
}
