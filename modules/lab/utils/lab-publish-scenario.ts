export type LabPublishResult = { ok: true } | { ok: false; reason: string }

import { gameplayQueuePlayerResetPolicy } from "@modules/gameplay"
import { labBuildMillionSparseLayout } from "@modules/lab/utils/lab-build-million-layout"
import type { LabVolumeLayout } from "@modules/lab/utils/lab-scenario-helpers"
import type { LabScenarioVolumeId } from "@modules/lab/utils/lab-scenario-volumes"
import {
  labBuildScenarioVolume,
  labInstallScenarioGameplay,
} from "@modules/lab/utils/lab-scenario-volumes"
import { worldAttemptAtomicSessionReplacement } from "@modules/world"

function publishLayout(layout: LabVolumeLayout): LabPublishResult {
  gameplayQueuePlayerResetPolicy("lab_deterministic")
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

export function labPublishBuiltScenario(
  id: LabScenarioVolumeId
): LabPublishResult {
  if (id === "voxel-million-storage") {
    return {
      ok: false,
      reason: "million-scenario-requires-async-builder",
    }
  }
  const layout = labBuildScenarioVolume(id)
  if (!layout) {
    return { ok: false, reason: "unknown-scenario-layout" }
  }
  const result = publishLayout(layout)
  if (result.ok) labInstallScenarioGameplay(id, layout)
  return result
}

export async function labPublishBuiltScenarioAsync(
  id: LabScenarioVolumeId,
  onProgress?: (placed: number, total: number) => void
): Promise<LabPublishResult> {
  if (id !== "voxel-million-storage") {
    return labPublishBuiltScenario(id)
  }
  const layout = await labBuildMillionSparseLayout(onProgress)
  const result = publishLayout(layout)
  if (result.ok) labInstallScenarioGameplay(id, layout)
  return result
}
