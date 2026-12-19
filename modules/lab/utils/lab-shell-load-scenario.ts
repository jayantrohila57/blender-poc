import type { LabScenario } from "@modules/lab/lab-scenario.types"
import { LAB_MILLION_VOXEL_TARGET } from "@modules/lab/utils/lab-build-million-layout"
import {
  type LabScenarioRunResult,
  labRunScenario,
  labRunScenarioAsync,
} from "@modules/lab/utils/lab-run-scenario"
import { labYieldToMain } from "@modules/lab/utils/lab-yield-main"
import {
  worldIsSessionGameplayBlocked,
  worldPeekGameSession,
  worldPeekGameSessionAttachCount,
} from "@modules/world"

export function labMillionProgressLabel(placed: number, total: number): string {
  const pct = Math.round((placed / total) * 100)
  return `Generating voxels… ${placed.toLocaleString()} / ${total.toLocaleString()} (${pct}%)`
}

export function labInitialMillionMessage(): string {
  return labMillionProgressLabel(0, LAB_MILLION_VOXEL_TARGET)
}

export async function labWaitForWorldSessionReady(
  isStale: () => boolean,
  timeoutMs = 20_000
): Promise<boolean> {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (isStale()) return false
    if (
      worldPeekGameSessionAttachCount() > 0 &&
      worldPeekGameSession() &&
      !worldIsSessionGameplayBlocked()
    ) {
      return true
    }
    await labYieldToMain()
    await new Promise((resolve) => {
      window.setTimeout(resolve, 50)
    })
  }
  return false
}

export function labExecuteScenarioLoad(
  scenario: LabScenario,
  onMillionProgress?: (placed: number, total: number) => void
): Promise<LabScenarioRunResult> {
  if (scenario.id === "voxel-million-storage") {
    return labRunScenarioAsync(scenario, onMillionProgress)
  }
  return Promise.resolve(labRunScenario(scenario))
}
