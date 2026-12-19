"use client"

import {
  InspectorAccordion,
  InspectorAccordionSection,
} from "@modules/_shared/components/inspector-accordion"
import { InspectorPropertyGrid } from "@modules/_shared/components/inspector-property-row"
import {
  type SceneMetrics,
  useSceneMetrics,
} from "@modules/scene/stores/scene-metrics"

function format(value: number | null, digits = 1, suffix = "") {
  return value === null || !Number.isFinite(value)
    ? "—"
    : `${value.toFixed(digits)}${suffix}`
}

function formatInt(value: number | null) {
  return value === null || !Number.isFinite(value) ? "—" : String(value)
}

function formatBytes(value: number | null) {
  if (value === null || !Number.isFinite(value)) return "—"
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(0)} KB`
  return `${(value / (1024 * 1024)).toFixed(1)} MB`
}

function rows(metrics: SceneMetrics) {
  return [
    { label: "FPS", value: format(metrics.fps, 0) },
    { label: "Frame", value: format(metrics.frameMs, 2, " ms") },
    { label: "Physics step", value: format(metrics.stepMs, 3, " ms") },
    { label: "GPU (timer)", value: format(metrics.gpuMs, 2, " ms") },
    { label: "Bodies", value: formatInt(metrics.bodies) },
    { label: "Colliders", value: formatInt(metrics.colliders) },
    { label: "Draw calls", value: formatInt(metrics.calls) },
    { label: "Triangles", value: formatInt(metrics.triangles) },
    { label: "Mesh gen", value: format(metrics.meshMs, 2, " ms") },
    { label: "Visible cells", value: formatInt(metrics.visibleCellCount) },
    { label: "Loaded voxels", value: formatInt(metrics.loadedVoxels) },
    { label: "Stored voxels", value: formatInt(metrics.storedVoxels) },
    { label: "Loaded chunks", value: formatInt(metrics.loadedChunks) },
    { label: "Stored chunks", value: formatInt(metrics.storedChunks) },
    { label: "Heap", value: formatBytes(metrics.heapUsedBytes) },
  ]
}

export function SceneMetricsInspector({
  embedded = false,
}: Readonly<{ embedded?: boolean }> = {}) {
  const metrics = useSceneMetrics()
  const grid = <InspectorPropertyGrid items={rows(metrics)} />
  if (embedded) return grid
  return (
    <InspectorAccordion defaultOpen={["performance"]}>
      <InspectorAccordionSection title="Performance" value="performance">
        {grid}
      </InspectorAccordionSection>
    </InspectorAccordion>
  )
}
