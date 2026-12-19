import { gameplayPlayerAttributesReset } from "@modules/gameplay/stores/gameplay-player-attributes-store"
import { gameplayRuntimeReset } from "@modules/gameplay/stores/gameplay-runtime-store"
import { gameplayResetDeathLatch } from "@modules/gameplay/utils/gameplay-death"
import { gameplayResetEntities } from "@modules/gameplay/utils/gameplay-entity-session"
import {
  gameplayEventLogReset,
  gameplayPublish,
} from "@modules/gameplay/utils/gameplay-event-log"
import { gameplayApplyFallDamage } from "@modules/gameplay/utils/gameplay-hazards"
import { gameplayResetTileProbe } from "@modules/gameplay/utils/gameplay-observe-player"
import { gameplayAttributesRegenReset } from "@modules/gameplay/utils/gameplay-player-attributes-regen"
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

  const before = worldRegisterSessionBeforeReplace(() => {
    gameplayResetTileProbe()
    gameplayResetDeathLatch()
    gameplayResetEntities()
    gameplayAttributesRegenReset()
  })
  const after = worldRegisterSessionAfterReplace((session) => {
    const generation = session.getSessionGeneration()
    gameplayEventLogReset(generation)
    gameplayRuntimeReset(generation)
    gameplayPlayerAttributesReset(generation)
    gameplayPublish({
      kind: "session.reset",
      detail: String(generation),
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
    registered = false
  }
}
