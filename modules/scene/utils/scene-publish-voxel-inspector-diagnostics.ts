import { gameVoxelInspectorDiagnosticsPublish } from "@modules/_shared/utils/game-voxel-inspector-diagnostics"
import type { SceneWorldVoxelSyncState } from "@modules/scene/utils/scene-build-world-voxel-sync-state"

export function scenePublishVoxelInspectorDiagnostics(
  syncState: SceneWorldVoxelSyncState
): void {
  const materialBatchCount = syncState.batches.length
  const diagnostics = {
    revision: syncState.revision,
    instanceCount: syncState.visibleCellCount,
    visibleCellCount: syncState.visibleCellCount,
    meshMs: syncState.meshMs,
    materialBatchCount,
    estimatedVoxelDrawCalls: syncState.drawCallCount,
    voxelColliderCount: syncState.colliderCount,
    hasVoxelFloor: syncState.hasVoxelFloor,
    sharedGeometryResourceCount: syncState.drawCallCount,
    distinctMaterialResourceCount: materialBatchCount,
  }
  gameVoxelInspectorDiagnosticsPublish(diagnostics)
}
