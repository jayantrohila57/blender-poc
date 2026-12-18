import type { SceneWorldVoxelRenderState } from "@modules/scene/utils/scene-build-world-voxel-render-state"
import {
  type WorldGameSession,
  type WorldVoxelColliderDescriptor,
  worldBuildVoxelColliderDescriptors,
  worldBuildVoxelInstanceBatches,
} from "@modules/world"

export type SceneWorldVoxelSyncState = SceneWorldVoxelRenderState & {
  colliders: WorldVoxelColliderDescriptor[]
  colliderCount: number
  hasVoxelFloor: boolean
}

const EMPTY_SYNC_STATE: SceneWorldVoxelSyncState = {
  revision: 0,
  batches: [],
  instanceCount: 0,
  drawCallCount: 0,
  colliders: [],
  colliderCount: 0,
  hasVoxelFloor: false,
}

export function sceneEmptyWorldVoxelSyncState(): SceneWorldVoxelSyncState {
  return EMPTY_SYNC_STATE
}

export function sceneBuildWorldVoxelSyncState(
  session: WorldGameSession
): SceneWorldVoxelSyncState {
  const snapshot = session.createSnapshot()
  const render = worldBuildVoxelInstanceBatches(snapshot)
  const physics = worldBuildVoxelColliderDescriptors(snapshot)

  return {
    revision: snapshot.revision,
    batches: render.batches,
    instanceCount: render.instanceCount,
    drawCallCount: render.drawCallCount,
    colliders: physics.colliders,
    colliderCount: physics.colliderCount,
    hasVoxelFloor: physics.hasVoxelFloor,
  }
}
