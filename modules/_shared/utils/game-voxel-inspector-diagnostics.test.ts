import {
  gameVoxelInspectorDiagnosticsPeek,
  gameVoxelInspectorDiagnosticsPublish,
  gameVoxelInspectorDiagnosticsResetForTests,
  gameVoxelInspectorDiagnosticsSubscribe,
} from "@modules/_shared/utils/game-voxel-inspector-diagnostics"
import { afterEach, describe, expect, it, vi } from "vitest"

describe("gameVoxelInspectorDiagnostics", () => {
  afterEach(() => {
    gameVoxelInspectorDiagnosticsResetForTests()
  })

  it("publishes snapshots to subscribers", () => {
    const listener = vi.fn()
    gameVoxelInspectorDiagnosticsSubscribe(listener)

    gameVoxelInspectorDiagnosticsPublish({
      revision: 2,
      instanceCount: 400,
      materialBatchCount: 1,
      estimatedVoxelDrawCalls: 1,
      voxelColliderCount: 400,
      hasVoxelFloor: true,
      sharedGeometryResourceCount: 1,
      distinctMaterialResourceCount: 1,
    })

    expect(gameVoxelInspectorDiagnosticsPeek().instanceCount).toBe(400)
    expect(listener).toHaveBeenCalledTimes(1)
  })
})