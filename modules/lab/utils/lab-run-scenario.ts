import type { LabScenario } from "@modules/lab/lab-scenario.types"
import { LAB_SCENARIOS } from "@modules/lab/lab-scenario-registry"
import {
  type LabPublishResult,
  labPublishBuiltScenario,
  labPublishBuiltScenarioAsync,
} from "@modules/lab/utils/lab-publish-scenario"
import type { LabScenarioVolumeId } from "@modules/lab/utils/lab-scenario-volumes"
import { playerRequestRespawn, playerSetInputBlocked } from "@modules/player"

export type LabScenarioRunResult = LabPublishResult

const VOLUME_SCENARIOS = new Set(
  LAB_SCENARIOS.filter((entry) => entry.runnable).map((entry) => entry.id)
)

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
