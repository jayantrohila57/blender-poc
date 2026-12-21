import type { LabScenario } from "@modules/lab/lab-scenario.types"
import { LAB_MILLION_VOXEL_TARGET } from "@modules/lab/utils/lab-build-million-layout"
import {
  type LabScenarioRunResult,
  labRunScenario,
  labRunScenarioAsync,
} from "@modules/lab/utils/lab-run-scenario"
import { worldWaitForSessionReady } from "@modules/world"

export function labMillionProgressLabel(placed: number, total: number): string {
  const pct = Math.round((placed / total) * 100)
  return `Generating voxels… ${placed.toLocaleString()} / ${total.toLocaleString()} (${pct}%)`
}

export function labInitialMillionMessage(): string {
  return labMillionProgressLabel(0, LAB_MILLION_VOXEL_TARGET)
}

export function labWaitForWorldSessionReady(
  isStale: () => boolean,
  timeoutMs = 20_000
): Promise<boolean> {
  return worldWaitForSessionReady(isStale, timeoutMs)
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
