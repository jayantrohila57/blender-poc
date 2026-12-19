import type { LabScenario } from "@modules/lab/lab-scenario.types"
import {
  type LabPublishResult,
  labPublishBuiltScenario,
  labPublishBuiltScenarioAsync,
} from "@modules/lab/utils/lab-publish-scenario"
import type { LabScenarioVolumeId } from "@modules/lab/utils/lab-scenario-volumes"
import { playerRequestRespawn, playerSetInputBlocked } from "@modules/player"

export type LabScenarioRunResult = LabPublishResult

const VOLUME_SCENARIOS = new Set<string>([
  "movement-flat-rolling",
  "movement-rapid-turns",
  "movement-bridge",
  "movement-gap",
  "jumping-steps",
  "gravity-ledge",
  "gravity-void-recovery",
  "input-keyboard",
  "input-gamepad",
  "water-swim",
  "terrain-hills",
  "performance-metrics-hud",
  "voxel-million-storage",
  "objectives-reach-destination",
  "hazards-floor-tile",
])

function finish(result: LabScenarioRunResult): LabScenarioRunResult {
  if (result.ok) playerRequestRespawn()
  return result
}

export function labRunScenario(scenario: LabScenario): LabScenarioRunResult {
  playerSetInputBlocked(true)
  if (!scenario.runnable) {
    return { ok: false, reason: "scenario-not-runnable" }
  }
  if (!VOLUME_SCENARIOS.has(scenario.id)) {
    return { ok: false, reason: "handler-not-wired" }
  }
  if (scenario.id === "voxel-million-storage") {
    return {
      ok: false,
      reason: "use-labRunScenarioAsync-for-million-storage",
    }
  }
  return finish(labPublishBuiltScenario(scenario.id as LabScenarioVolumeId))
}

export async function labRunScenarioAsync(
  scenario: LabScenario,
  onProgress?: (placed: number, total: number) => void
): Promise<LabScenarioRunResult> {
  playerSetInputBlocked(true)
  if (!scenario.runnable) {
    return { ok: false, reason: "scenario-not-runnable" }
  }
  if (!VOLUME_SCENARIOS.has(scenario.id)) {
    return { ok: false, reason: "handler-not-wired" }
  }
  const result = await labPublishBuiltScenarioAsync(
    scenario.id as LabScenarioVolumeId,
    onProgress
  )
  return finish(result)
}
