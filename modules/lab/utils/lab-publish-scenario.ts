import type { LabScenarioRunResult } from "@modules/lab/utils/lab-run-scenario"
import type { LabScenarioVolumeId } from "@modules/lab/utils/lab-scenario-volumes"
import {
  labBuildScenarioVolume,
  labInstallScenarioGameplay,
} from "@modules/lab/utils/lab-scenario-volumes"
import { worldAttemptAtomicSessionReplacement } from "@modules/world"

export function labPublishBuiltScenario(
  id: LabScenarioVolumeId
): LabScenarioRunResult {
  const layout = labBuildScenarioVolume(id)
  if (!layout) {
    return { ok: false, reason: "unknown-scenario-layout" }
  }
  labInstallScenarioGameplay(id)
  const result = worldAttemptAtomicSessionReplacement({
    kind: "volume",
    volume: layout.volume,
    configuredSpawnTile: layout.spawn,
    bounds: layout.bounds,
  })
  if (!result.ok) {
    return { ok: false, reason: result.reason ?? "replacement-failed" }
  }
  return { ok: true }
}
