import type { SceneWorldVoxelSyncState } from "@modules/scene/utils/scene-build-world-voxel-sync-state"
import { sceneBuildWorldVoxelSyncState } from "@modules/scene/utils/scene-build-world-voxel-sync-state"
import { scenePublishVoxelInspectorDiagnostics } from "@modules/scene/utils/scene-publish-voxel-inspector-diagnostics"
import type { WorldGameSession } from "@modules/world"
import { worldNotifyVolumeSyncListeners } from "@modules/world/utils/world-volume-sync-listeners"

export function sceneSubscribeWorldVoxelSyncState(
  session: WorldGameSession,
  onChange: (state: SceneWorldVoxelSyncState) => void
): () => void {
  const sync = () => {
    const nextState = sceneBuildWorldVoxelSyncState(session)
    scenePublishVoxelInspectorDiagnostics(nextState)
    worldNotifyVolumeSyncListeners()
    onChange(nextState)
  }

  sync()
  const unsubscribeVolume = session.volume.subscribe(sync)

  return () => {
    unsubscribeVolume()
  }
}
