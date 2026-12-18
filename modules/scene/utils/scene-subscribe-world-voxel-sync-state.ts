import type { SceneWorldVoxelSyncState } from "@modules/scene/utils/scene-build-world-voxel-sync-state"
import { sceneBuildWorldVoxelSyncState } from "@modules/scene/utils/scene-build-world-voxel-sync-state"
import type { WorldGameSession } from "@modules/world"

export function sceneSubscribeWorldVoxelSyncState(
  session: WorldGameSession,
  onChange: (state: SceneWorldVoxelSyncState) => void
): () => void {
  const sync = () => {
    onChange(sceneBuildWorldVoxelSyncState(session))
  }

  sync()
  const unsubscribeVolume = session.volume.subscribe(sync)

  return () => {
    unsubscribeVolume()
  }
}
