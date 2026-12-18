import { worldBuildVoxelInstanceBatches } from "@modules/world/utils/world-build-voxel-instance-batches"
import type { WorldGameSession } from "@modules/world/world-voxel.types"
import type { WorldVoxelInstanceBuildResult } from "@modules/world/world-voxel-render.types"

export type SceneWorldVoxelRenderState = WorldVoxelInstanceBuildResult & {
  revision: number
}

/** Derive GPU instance batches from the session snapshot at the current revision. */
export function sceneBuildWorldVoxelRenderState(
  session: WorldGameSession
): SceneWorldVoxelRenderState {
  const snapshot = session.createSnapshot()
  const build = worldBuildVoxelInstanceBatches(snapshot)

  return {
    revision: snapshot.revision,
    ...build,
  }
}
