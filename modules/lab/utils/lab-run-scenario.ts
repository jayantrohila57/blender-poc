import type { LabScenario } from "@modules/lab/lab-scenario.types"
import { labPublishBuiltScenario } from "@modules/lab/utils/lab-publish-scenario"
import type { LabScenarioVolumeId } from "@modules/lab/utils/lab-scenario-volumes"
import { playerRequestRespawn, playerSetInputBlocked } from "@modules/player"

export type LabScenarioRunResult = { ok: true } | { ok: false; reason: string }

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

export function labRunScenario(scenario: LabScenario): LabScenarioRunResult {
  playerSetInputBlocked(true)
  if (!scenario.runnable) {
    return { ok: false, reason: "scenario-not-runnable" }
  }
  if (!VOLUME_SCENARIOS.has(scenario.id)) {
    return { ok: false, reason: "handler-not-wired" }
  }
  const result = labPublishBuiltScenario(scenario.id as LabScenarioVolumeId)
  if (result.ok) playerRequestRespawn()
  return result
}
