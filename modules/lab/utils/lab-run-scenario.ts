import {
  gameplayLoadHazardStripScenario,
  gameplayLoadReachDestinationScenario,
} from "@modules/gameplay"
import type { LabScenario } from "@modules/lab/lab-scenario.types"
import { playerRequestRespawn, playerSetInputBlocked } from "@modules/player"
import { TERRAIN_PROFILES, terrainLoadSession } from "@modules/terrain"
import {
  worldLoadTerrainScenario,
  worldResetSessionToSeededFixture,
} from "@modules/world"

export type LabScenarioRunResult = { ok: true } | { ok: false; reason: string }

export function labRunScenario(scenario: LabScenario): LabScenarioRunResult {
  playerSetInputBlocked(true)
  let result: LabScenarioRunResult = {
    ok: false,
    reason: "Scenario is not runnable",
  }

  switch (scenario.id) {
    case "movement-flat-rolling":
    case "movement-continuous":
    case "movement-rapid-turns":
    case "input-keyboard":
      result = mapReplacement(worldResetSessionToSeededFixture())
      break
    case "movement-gap":
      result = mapReplacement(worldLoadTerrainScenario("Gap"))
      break
    case "movement-bridge":
      result = mapReplacement(worldLoadTerrainScenario("Bridge"))
      break
    case "gravity-ledge":
      result = mapReplacement(worldLoadTerrainScenario("Drop"))
      break
    case "jumping-steps":
      result = mapReplacement(worldLoadTerrainScenario("Steps"))
      break
    case "terrain-hills":
      result = mapReplacement(terrainLoadSession(TERRAIN_PROFILES.hills))
      break
    case "terrain-island":
      result = mapReplacement(terrainLoadSession(TERRAIN_PROFILES.island))
      break
    case "terrain-lake":
      result = mapReplacement(terrainLoadSession(TERRAIN_PROFILES.lake))
      break
    case "performance-metrics-hud":
      result = mapReplacement(worldResetSessionToSeededFixture())
      break
    case "water-swim":
      result = mapReplacement(terrainLoadSession(TERRAIN_PROFILES.lake))
      break
    case "objectives-reach-destination":
      result = mapReplacement(gameplayLoadReachDestinationScenario())
      break
    case "hazards-floor-tile":
      result = mapReplacement(gameplayLoadHazardStripScenario())
      break
    default:
      if (!scenario.runnable) return result
      return {
        ok: false,
        reason: "Handler not wired for this scenario id",
      }
  }

  if (result.ok) playerRequestRespawn()
  return result
}

function mapReplacement(replacement: {
  ok: boolean
  reason?: string
  sessionGeneration?: number
}): LabScenarioRunResult {
  if (replacement.ok) return { ok: true }
  return { ok: false, reason: replacement.reason ?? "replacement-failed" }
}
