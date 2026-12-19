import type { SceneWorldVoxelSyncState } from "@modules/scene/utils/scene-build-world-voxel-sync-state"
import { sceneBuildWorldVoxelSyncState } from "@modules/scene/utils/scene-build-world-voxel-sync-state"
import { scenePublishVoxelInspectorDiagnostics } from "@modules/scene/utils/scene-publish-voxel-inspector-diagnostics"
import {
  type WorldGameSession,
  worldNotifyVolumeSyncListeners,
} from "@modules/world"

export function sceneSubscribeWorldVoxelSyncState(
  session: WorldGameSession,
  onChange: (state: SceneWorldVoxelSyncState) => void,
  initial: SceneWorldVoxelSyncState
): () => void {
  const sync = () => {
    const nextState = sceneBuildWorldVoxelSyncState(session)
    scenePublishVoxelInspectorDiagnostics(nextState)
    worldNotifyVolumeSyncListeners()
    onChange(nextState)
  }

  const unsubscribeVolume = session.volume.subscribe(sync)
  if (initial.revision !== session.getRevision()) sync()
  else scenePublishVoxelInspectorDiagnostics(initial)

  return () => {
    unsubscribeVolume()
  }
}
