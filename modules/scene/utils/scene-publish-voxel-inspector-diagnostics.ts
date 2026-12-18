import { gameVoxelInspectorDiagnosticsPublish } from "@modules/_shared/utils/game-voxel-inspector-diagnostics"
import type { SceneWorldVoxelSyncState } from "@modules/scene/utils/scene-build-world-voxel-sync-state"

export function scenePublishVoxelInspectorDiagnostics(
  syncState: SceneWorldVoxelSyncState
): void {
  const materialBatchCount = syncState.batches.length
  gameVoxelInspectorDiagnosticsPublish({
    revision: syncState.revision,
    instanceCount: syncState.instanceCount,
    materialBatchCount,
    estimatedVoxelDrawCalls: syncState.drawCallCount,
    voxelColliderCount: syncState.colliderCount,
    hasVoxelFloor: syncState.hasVoxelFloor,
    sharedGeometryResourceCount: syncState.instanceCount > 0 ? 1 : 0,
    distinctMaterialResourceCount: materialBatchCount,
  })
}
